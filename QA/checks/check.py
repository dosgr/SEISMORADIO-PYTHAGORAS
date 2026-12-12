from playwright.sync_api import sync_playwright
def launch(p,b):
 return getattr(p,b).launch(**({'executable_path':__import__('os').environ.get('GAIA_CHROMIUM','/tmp/chromium'),'args':['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']} if b=='chromium' else {}))
if __name__=='__main__':
 with sync_playwright() as p:
  for b in ['chromium','firefox','webkit']:
   try:
    x=launch(p,b);print(b,x.version);x.close()
   except Exception as e: print(str(e)[:600])
