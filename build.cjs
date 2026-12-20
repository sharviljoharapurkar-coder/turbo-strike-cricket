const esbuild=require('esbuild')
const nodePaths=(process.env.NODE_PATH||'').split(require('path').delimiter).filter(Boolean)
for(const [entry,outfile,platform] of [['src/main.tsx','public/shop.js','browser'],['src/server.ts','server.cjs','node']]){
 esbuild.buildSync({entryPoints:[entry],outfile,nodePaths,platform,bundle:true,jsx:'automatic',minify:true,define:{'process.env.NODE_ENV':'"production"'}})
}
require('fs').copyFileSync('src/globals.css','public/globals.css')
