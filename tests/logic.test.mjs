import assert from'node:assert';import{scoreSiteVisit,enquiryCheck}from'../src/logic.js';
assert.equal(scoreSiteVisit({budget:90,timeline:'now',area:'Whitefield'}).label,'Hot');assert.equal(scoreSiteVisit({budget:60,timeline:'30d',area:''}).label,'Warm');assert.equal(scoreSiteVisit({budget:0,timeline:'later',area:''}).label,'Cold');assert.equal(scoreSiteVisit({budget:90,timeline:'now',area:'  '}).score,75);
assert.equal(enquiryCheck({name:'A',email:'a@b.co',message:'hi'}),true);assert.equal(enquiryCheck({name:'A',email:'nope',message:'hi'}),false);
console.log('sitevisit tests pass');
