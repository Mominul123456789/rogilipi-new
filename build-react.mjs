import {build} from 'vite';
for(const name of ['public','admin','case-view','rx-view','offline-doctor']) await build({configFile:false,publicDir:false,build:{outDir:'site/react',emptyOutDir:name==='public',sourcemap:false,lib:{entry:`src/${name}.tsx`,name:`Rogilipi_${name.replace(/-/g,'_')}`,formats:['iife'],fileName:()=>`${name}.js`},rollupOptions:{output:{inlineDynamicImports:true}}}});
