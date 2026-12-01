import test from "node:test";
import assert from "node:assert/strict";
import {resolveBirthTime as resolve} from "../src/birth-time.js";
test("summer and winter offsets",()=>{assert.deepEqual(resolve("2000-07-01","12:00","America/New_York").candidates,["2000-07-01T16:00:00.000Z"]);assert.deepEqual(resolve("2000-01-01","12:00","America/New_York").candidates,["2000-01-01T17:00:00.000Z"])});
test("DST gap",()=>assert.equal(resolve("2024-03-10","02:30","America/New_York").status,"nonexistent"));
test("DST fold returns both",()=>assert.deepEqual(resolve("2024-11-03","01:30","America/New_York"),{status:"ambiguous",candidates:["2024-11-03T05:30:00.000Z","2024-11-03T06:30:00.000Z"]}));
test("fractional offset",()=>assert.deepEqual(resolve("2000-01-01","12:00","Asia/Kathmandu").candidates,["2000-01-01T06:15:00.000Z"]));
test("unknown time does not invent UTC",()=>assert.deepEqual(resolve("2000-01-01","",""),{status:"unknown",candidates:[]}));
test("invalid inputs",()=>{for(const args of [["2000-01-01","25:00","America/New_York"],["2001-02-29","12:00","America/New_York"],["2000-01-01","12:00","Mars/Olympus"],["1960-01-01","12:00","America/New_York"]])assert.throws(()=>resolve(...args))});
