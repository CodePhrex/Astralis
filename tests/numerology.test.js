import test from "node:test";import assert from "node:assert/strict";import {blueprint,reduce} from "../src/numerology.js";
test("retains master numbers and reduces ordinary numbers",()=>{assert.equal(reduce(29),11);assert.equal(reduce(35),8);assert.equal(reduce(22),22)});
test("known Pythagorean example",()=>{assert.deepEqual(blueprint("Ada","2000-01-01"),{lifePath:4,birthday:1,destiny:6,soulUrge:2,personality:4})});
test("optional name",()=>{assert.equal(blueprint("","2000-01-01").destiny,null)});
test("rejects invalid and future dates",()=>{for(const d of ["2001-02-29","9999-01-01","x","0000-01-01"])assert.throws(()=>blueprint("Ada",d))});
test("normalizes accented letters",()=>{assert.deepEqual(blueprint("Áda","2000-01-01"),blueprint("Ada","2000-01-01"))});
