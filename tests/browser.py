"""Run from project root with Python Playwright. Set CHROMIUM to use a system binary."""
import os, threading, functools, json
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright

class Handler(SimpleHTTPRequestHandler):
    def copyfile(self,src,dst):
        try: super().copyfile(src,dst)
        except (BrokenPipeError,ConnectionResetError): pass
    def log_message(self,*args): pass

class Server(ThreadingHTTPServer):
    request_queue_size=128

def serve():
    server=Server(('127.0.0.1',0),Handler)
    threading.Thread(target=server.serve_forever,daemon=True).start()
    return server,f'http://127.0.0.1:{server.server_port}/'

def visit(page,route):
    page.evaluate('route=>location.hash=route',route)
    page.wait_for_function('document.activeElement.tagName==="H1"')

def checks(browser,w,h):
    server,url=serve()
    context=browser.new_context(viewport=dict(width=w,height=h),is_mobile=w<500,has_touch=w<500,
        timezone_id='Europe/London',color_scheme='dark' if w<400 else 'light',reduced_motion='reduce')
    page=context.new_page()
    page.set_default_timeout(9000)
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.on("console",lambda e:errors.append(e.text) if e.type=="error" else None)
    page.goto(url)
    page.wait_for_function('document.querySelector("#offline").textContent==="Offline library ready"')
    page.locator('#day-select').select_option('8')
    page.locator('form button').click()
    page.wait_for_selector('article')
    assert not page.locator('[href="#/catchup"]').count()
    page.locator('#quiet').click()
    assert not page.locator('.nav-day').is_visible()
    page.keyboard.press('Escape')
    page.locator('.complete-day-btn').click()
    page.get_by_text('Undo completion',exact=True).click()
    assert page.locator('.complete-day-btn').is_enabled()
    page.locator('.complete-day-btn').click()
    page.evaluate("scrollTo(0,700)")
    page.reload()
    page.wait_for_selector('article')
    assert abs(page.evaluate('scrollY')-700)<3
    page.locator('.nav-day a').last.click()
    page.wait_for_selector('[href="#/day/10"]')
    assert page.locator('.complete-day-btn').is_enabled()
    assert page.evaluate('scrollY')==0
    page.locator('.complete-day-btn').click()
    page.locator('#menu summary').click()
    page.locator('[href="#/settings"]').click()
    page.wait_for_selector('.panel')
    page.locator('.panel select').first.select_option('2')
    page.get_by_text('Reset Progress',exact=True).click()
    page.get_by_text('Reset all progress',exact=True).click()
    page.keyboard.press('Escape')
    page.locator('dialog').wait_for(state='detached')
    page.locator('.brand').click()
    page.wait_for_selector('article')
    assert page.locator('.complete-day-btn').is_disabled()
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    page.locator('.eyebrow').click()
    page.wait_for_selector('.days a')
    assert page.locator('.days a').count()==33
    server.shutdown()
    server.server_close()
    page.reload()
    page.wait_for_selector('.days a')
    paths=['traditional','contemporary','lite','joseph'] if w in [412,1366] else ['traditional']
    for mode in paths:
        page.evaluate("""m=>{localStorage.setItem('consecration.mode',JSON.stringify('mode:'+m));
          localStorage.setItem('consecration.trips.mode:'+m,localStorage.getItem('consecration.trips.mode:traditional'))}""",mode)
        for n in (range(1,34) if w in [412,1366] else [13,33]):
            data=json.loads(Path(f'prayers/{mode}/day-{n:02}.json').read_text())
            page.evaluate('n=>location.hash="#/day/"+n',n)
            page.wait_for_function('title=>document.querySelector("article h1")?.textContent===title',arg=data["title"])
            assert page.locator('article section').count()==len(data["sections"])+len(data.get("dailyPrayers",[]))
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(mode,n,w)
            if n==33:
                page.locator('article header button.shortcut').click()
                assert page.locator('.act h2').evaluate('h=>h===document.activeElement')
    assert not errors,errors
    context.close()
    print(w,h,'passed',flush=True)

def migration(browser):
    server,url=serve()
    for denied in (False,True):
        page=browser.new_page()
        page.set_default_timeout(5000)
        if denied:
            page.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw Error('blocked')}})")
        else:
            page.add_init_script("""const d=new Date(), date=new Date(d-d.getTimezoneOffset()*60000).toISOString().slice(0,10);
              localStorage.setItem('consecration.startDate',JSON.stringify(date));
              localStorage.setItem('consecration.completedDays',JSON.stringify([date]));
              localStorage.setItem('consecration.mode','"mode:lite"');""")
        page.goto(url)
        if denied:
            page.locator('form button').click()
            page.locator('.complete-day-btn').click()
            assert page.locator('#storage').is_visible()
        else:
            page.wait_for_selector('article')
            assert page.locator('.complete-day-btn').is_disabled()
            assert 'Lite' in page.locator('.eyebrow').text_content()
        page.context.close()
    server.shutdown()
    print('legacy progress and denied storage passed')

def continuity(browser):
    server,url=serve()
    page=browser.new_context(viewport=dict(width=412,height=915),timezone_id='Europe/London').new_page()
    page.set_default_timeout(6000)
    page.goto(url)
    page.wait_for_selector('#day-select')
    page.locator('form button').click()
    page.wait_for_selector('article')
    page.evaluate("""()=>{
      const key="consecration.trips.mode:traditional";
      const trips=JSON.parse(localStorage.getItem(key));
      const start=new Date(trips[0].start);
      trips[0].start=new Date(start-5*86400000).toISOString().slice(0,10);
      localStorage.setItem(key,JSON.stringify(trips));
    }""")
    page.reload()
    page.locator('[href="#/catchup"]').click()
    page.locator('section.panel').nth(4).wait_for()
    assert page.locator('section.panel').count()==5
    page.locator('section.panel button').first.click()
    page.locator('section.panel a').first.click()
    assert page.locator('.complete-day-btn').is_enabled()
    page.locator('.complete-day-btn').click()
    page.locator('.eyebrow').click()
    page.locator('[href="#/start"]').click()
    page.locator('form button.primary').click()
    page.locator('dialog .primary').click()
    assert page.locator('.complete-day-btn').is_enabled()
    page.locator('.eyebrow').click()
    page.get_by_text('Archive',exact=True).click()
    assert '1 of 33 completed' in page.locator('main details').inner_text()
    page.locator('[href="#/start"]').click()
    page.get_by_text('St. Joseph',exact=True).click()
    page.locator('form summary').click()
    page.locator('form details select').select_option(index=1)
    page.locator('form button.primary').click()
    page.wait_for_selector('main .primary')
    assert page.locator('h1').text_content()=='St. Joseph'
    other=page.context.new_page()
    other.goto(url+'#/settings')
    other.get_by_text('Lite',exact=True).click()
    page.get_by_text('Journey changed in another tab').wait_for()
    page.get_by_text('Reload',exact=True).click()
    page.wait_for_selector('form')
    page.context.close()
    server.shutdown()
    print('summaries, renewal, archive, planning and separate paths passed',flush=True)

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    migration(browser)
    continuity(browser)
    for w,h in [(320,568),(360,800),(390,844),(412,915),(430,932),(768,1024),(1366,768),(1920,1080)]:
        checks(browser,w,h)
    browser.close()
