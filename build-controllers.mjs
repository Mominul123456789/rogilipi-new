import ts from 'typescript';
import {readFileSync,writeFileSync} from 'node:fs';
for(const [input,output] of [['case-controller','site/case/case-engine.js'],['rx-controller','site/prescription/rx-controller.js']]){
 const source=readFileSync(`src/controllers/${input}.ts`,'utf8');
 const result=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.None,removeComments:false},fileName:`${input}.ts`,reportDiagnostics:true});
 if(result.diagnostics?.length)throw Error(ts.formatDiagnosticsWithColorAndContext(result.diagnostics,{getCanonicalFileName:f=>f,getCurrentDirectory:()=>process.cwd(),getNewLine:()=>"\n"}));
 writeFileSync(output,result.outputText);
}

const draftSource=readFileSync('src/storage/draft-storage.ts','utf8');
const draft=ts.transpileModule(draftSource,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.None,strict:true},fileName:'draft-storage.ts',reportDiagnostics:true});
if(draft.diagnostics?.length)throw Error('Draft storage TypeScript transpilation failed');
writeFileSync('site/case/draft-storage.js',draft.outputText);
