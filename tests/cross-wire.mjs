import {execFileSync} from "node:child_process";
import assert from "node:assert/strict";
import {encodeBT2} from "../src/hardware.mjs";
const actual=execFileSync(process.argv[2],{encoding:"utf8"}).trim();
const expected=Buffer.from(encodeBT2({seq:42,timeUs:123456,rateHz:1000,raw:[-2147483648,2147483647],synthetic:true})).toString("hex");
assert.equal(actual,expected);console.log("PASS C/JS BT2 byte conformance");
