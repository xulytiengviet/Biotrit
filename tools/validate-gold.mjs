import {readFile,stat,realpath} from "node:fs/promises";
import {createReadStream} from "node:fs";
import {createHash} from "node:crypto";
import {dirname,resolve,relative,isAbsolute} from "node:path";
import {validateManifest} from "../src/dataset.mjs";
try {
 const manifest=process.argv[2];if(!manifest)throw Error("usage: npm run validate -- path/to/manifest.jsonl");
 if((await stat(manifest)).size>64*1024*1024)throw Error("manifest >64 MiB");
 const rows=(await readFile(manifest,"utf8")).split(/\r?\n/).filter(l=>l.trim()).map(l=>JSON.parse(l));const result=validateManifest(rows);
 const root=await realpath(dirname(manifest));const verified=new Map();
 for(const r of rows)for(const c of r.channels){const p=await realpath(resolve(root,c.path));const rel=relative(root,p);if(!rel||rel===".."||rel.startsWith(".."+(process.platform==="win32"?"\\":"/"))||isAbsolute(rel)||!(await stat(p)).isFile())throw Error("channel path outside data root or not a file");if(!verified.has(p)){const hash=createHash("sha256");for await(const chunk of createReadStream(p))hash.update(chunk);verified.set(p,hash.digest("hex"))}if(verified.get(p)!==c.sha256)throw Error("channel digest mismatch")}
 console.log(JSON.stringify({...result,verifiedFiles:verified.size,warning:"metadata and file integrity only; consent and signal content require independent review"},null,2));
}catch(e){console.error(e.message);process.exitCode=1}
