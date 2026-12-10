import test from 'node:test';
import assert from 'node:assert/strict';
import { registerUser, loginUser } from '../src/controllers/authController.js';
import { createNotes, updateNotes, getNoteById, deleteNote } from '../src/controllers/notesController.js';
import { enhanceNote } from '../src/controllers/aiController.js';
import protect from '../src/middleware/authMiddleware.js';
import { rateLimit } from '../src/middleware/rateLimiter.js';
import jwt from 'jsonwebtoken';
function response() { return { statusCode: 200, status(n) { this.statusCode=n; return this; }, json(data) { this.data=data; return this; } }; }
const invalidCases = [
 ['registration rejects non-string fields', registerUser, {body:{name:1,userName:'abc',email:'a@b.com',password:'12345678'}}],
 ['registration rejects short password', registerUser,{body:{name:'Test',userName:'abc',email:'a@b.com',password:'123'}}],
 ['registration rejects invalid email', registerUser,{body:{name:'Test',userName:'abc',email:'abc',password:'12345678'}}],
 ['login rejects invalid types', loginUser,{body:{loginId:42,password:'abc'}}],
 ['create rejects empty title',createNotes,{body:{title:' ',content:'note'}}],
 ['update rejects invalid fields',updateNotes,{params:{id:'507f1f77bcf86cd799439011'},body:{title:3,content:'note'}}],
 ['get rejects malformed ID',getNoteById,{params:{id:'bad'}}],
 ['delete rejects malformed ID',deleteNote,{params:{id:'bad'}}],
 ['AI rejects non-string input',enhanceNote,{body:{text:123}}],
 ['AI rejects unknown mode',enhanceNote,{body:{text:'hello',mode:'bad'}}],
];
for (const [name, handler, req] of invalidCases) test(name,async()=>{const res=response(); await handler(req,res); assert.equal(res.statusCode,400);});
test('AI missing key returns 503',async()=>{delete process.env.GEMINI_KEY; const res=response(); await enhanceNote({body:{text:'hello'}},res); assert.equal(res.statusCode,503);});
test('auth rejects wrong scheme',()=>{const res=response(); protect({headers:{authorization:'Basic abc'}},res,()=>assert.fail()); assert.equal(res.statusCode,401);});
test('auth accepts valid token',()=>{process.env.JWT_SECRET='test-secret'; const userId='507f1f77bcf86cd799439011'; const token=jwt.sign({userId},process.env.JWT_SECRET); const req={headers:{authorization:`Bearer ${token}`}}; let next=false; protect(req,response(),()=>next=true); assert.equal(next,true); assert.equal(req.user.userId,userId);});
test('local rate limit isolates identifiers',async()=>{delete process.env.UPSTASH_REDIS_REST_URL; delete process.env.UPSTASH_REDIS_REST_TOKEN; const middleware=rateLimit('test',1,60); let next=0; await middleware({ip:'a'},response(),()=>next++); const res=response(); await middleware({ip:'a'},res,()=>next++); await middleware({ip:'b'},response(),()=>next++); assert.equal(res.statusCode,429); assert.equal(next,2);});
