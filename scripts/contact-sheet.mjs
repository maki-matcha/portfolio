import sharp from 'sharp'; import fs from 'node:fs'; import path from 'node:path'
const [dir, out] = process.argv.slice(2)
const files = fs.readdirSync(dir).filter(f=>/.(webp|jpe?g)$/.test(f))
const W=300,H=220,cols=6,rows=Math.ceil(files.length/cols)
const comps=[]
for (const [i,f] of files.entries()){
  const buf=await sharp(path.join(dir,f)).resize(W,H-24,{fit:'contain',background:'#ddd'}).toBuffer()
  const label=Buffer.from(`<svg width="${W}" height="24"><rect width="100%" height="100%" fill="#fff"/><text x="4" y="17" font-size="15" font-family="Arial">${f}</text></svg>`)
  const x=(i%cols)*W,y=Math.floor(i/cols)*H
  comps.push({input:buf,left:x,top:y},{input:label,left:x,top:y+H-24})
}
await sharp({create:{width:W*cols,height:H*rows,channels:3,background:'#fff'}}).composite(comps).jpeg().toFile(out)
