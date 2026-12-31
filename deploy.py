#!/usr/bin/env python3
"""Deploy POLIS source to existing Vercel project via connector upload_file + create_deployment."""
import os,base64,json,hashlib,subprocess,sys
TEAM='team_DZc9ekiyp3BFeuHX0xTEdT9h'; PROJ='prj_cqdsHdybqPGJDrhCI86veKXIpPdv'
paths=[]
for r in ['src','public']:
 for root,_,fs in os.walk(r):
  for f in fs: paths.append(os.path.join(root,f))
paths+=['package.json','astro.config.mjs','tsconfig.json','README.md','DESIGN.md','ARCHITECTURE.md','NOTICE.md']
refs=[]
for p in sorted(paths):
 data=open(p,'rb').read(); sha=hashlib.sha1(data).hexdigest()
 args={'teamId':TEAM,'contentLength':len(data),'xVercelDigest':sha,'requestBody':base64.b64encode(data).decode()}
 r=subprocess.run(['/opt/hatch/bin/vercel','call-tool','--name','upload_file','--arguments-json',json.dumps(args)],capture_output=True,text=True)
 if r.returncode!=0: print('FAIL',p,r.stdout[:400]); sys.exit(1)
 refs.append({'file':p,'sha':sha,'size':len(data)})
args={'teamId':TEAM,'forceNew':'1','requestBody':{'name':'gwinnett-townhall','project':PROJ,'target':'production','files':refs,
 'projectSettings':{'framework':'astro','buildCommand':'npm run build','outputDirectory':'dist','installCommand':'npm install'}}}
r=subprocess.run(['/opt/hatch/bin/vercel','call-tool','--name','create_deployment','--arguments-json',json.dumps(args)],capture_output=True,text=True)
print(r.stdout[:3000]); print(r.stderr[:500],file=sys.stderr)
