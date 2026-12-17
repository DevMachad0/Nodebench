"""Actual HTTP uploads and authenticated admin/student flows with isolated storage."""
import json
import subprocess
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
FIXTURE = r'''
import { createAppServer } from './server.js';
import { ObjectId } from 'mongodb';
import { hashToken } from './server/security.js';
import memory from './tests/helpers/memory-db.cjs';
const users=['admin','aluno','aluno'].map((role,i)=>({_id:new ObjectId(),role,active:true,name:['Administrador','Ana Oliveira','Bruno Santos'][i],email:['admin','ana','bruno'][i]+'@nodebench.test'}));
const sessions=users.map((u,i)=>({tokenHash:hashToken('token'+i),userId:u._id,expiresAt:new Date(Date.now()+3600000)}));
const server=createAppServer({db:memory.memoryDb({users,sessions}),attachmentsRoot:process.argv[1]});
server.listen(0,'127.0.0.1',()=>console.log(JSON.stringify({url:'http://127.0.0.1:'+server.address().port,ids:users.map(u=>String(u._id))})));
process.stdin.once('data',()=>{server.close();server.closeAllConnections();});
'''

with tempfile.TemporaryDirectory() as directory:
    server = subprocess.Popen(['node','--input-type=module','-e',FIXTURE,directory],cwd=ROOT,stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=subprocess.PIPE,text=True)
    try:
        info=json.loads(server.stdout.readline())
        with sync_playwright() as p:
            browser=p.chromium.launch(channel='msedge')
            context=browser.new_context(viewport={'width':1500,'height':1050},accept_downloads=True)
            context.add_cookies([{'name':'nb_session','value':'token0','url':info['url']}])
            page=context.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
            page.goto(info['url']+'/index.html?view=contents')
            page.locator('#wsNewContent').wait_for(state='visible')
            assert page.locator('[data-view="contents"]').is_visible()
            page.locator('#wsNewContent').click()
            form=page.locator('#wsContentForm');form.locator('[name="title"]').fill('Introdução ao Arduino')
            form.locator('[name="description"]').fill('Material da primeira aula.\nAssista ao vídeo e consulte a apostila para montar seu circuito.')
            form.locator('[name="audience"]').select_option('selected')
            form.locator('[name="recipientIds"]').select_option(info['ids'][1])
            page.locator('#wsContentRecipientSearch').fill('ana')
            assert not form.locator('[name="recipientIds"] option').first.get_attribute('hidden')
            page.locator('#wsContentRecipientSearch').fill('')
            page.screenshot(path=str(Path(tempfile.gettempdir())/'nodebench-contents-form.png'),full_page=True)
            # Produce a real browser-playable video without external fixtures.
            video=bytes(page.evaluate('''async()=>{
              const canvas=document.createElement('canvas');canvas.width=320;canvas.height=180;
              document.body.append(canvas);canvas.style.cssText='position:fixed;top:0;left:0;width:320px;height:180px;z-index:99999';
              const ctx=canvas.getContext('2d');ctx.fillStyle='#263e31';ctx.fillRect(0,0,320,180);
              const stream=canvas.captureStream(10),recorder=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8'}),chunks=[];
              recorder.ondataavailable=e=>chunks.push(e.data);
              const result=new Promise(resolve=>recorder.onstop=async()=>resolve([...new Uint8Array(await new Blob(chunks).arrayBuffer())]));
              recorder.start(100);let frame=0;const timer=setInterval(()=>{ctx.fillStyle=frame++%2?'#b4f776':'#263e31';ctx.fillRect(20,20,60,60);stream.getVideoTracks()[0].requestFrame?.()},50);
              setTimeout(()=>{clearInterval(timer);recorder.stop();canvas.remove()},800);
              result.then(()=>stream.getTracks().forEach(track=>track.stop()));return result;
            }'''))
            assert len(video)>200,('Video recording must contain frames',len(video))
            form.locator('[name="files"]').set_input_files([
                {'name':'Apostila.pdf','mimeType':'application/pdf','buffer':b'%PDF-1.4\n1 0 obj<</Type/Catalog>>endobj\n%%EOF'},
                {'name':'Guia.docx','mimeType':'application/vnd.openxmlformats-officedocument.wordprocessingml.document','buffer':b'Office document example'},
                {'name':'Aula.webm','mimeType':'video/webm','buffer':video},
            ])
            with page.expect_response(lambda r:r.url.endswith('/api/contents') and r.request.method=='POST') as response:
                form.get_by_role('button',name='Publicar conteúdo',exact=True).click()
            assert response.value.status==201,response.value.text()
            record=response.value.json()['content']
            page.locator('.content-card').wait_for()
            assert len(list((Path(directory)/record['id']).iterdir()))==3
            page.locator('.content-card [data-edit]').click()
            assert form.locator('[name="title"]').input_value()=='Introdução ao Arduino'
            assert form.locator('[name="recipientIds"]').evaluate('(el)=>[...el.selectedOptions].map(o=>o.value)')==[info['ids'][1]]
            form.get_by_role('button',name='Cancelar',exact=True).click()
            page.reload();page.locator('.content-card').wait_for()
            page.screenshot(path=str(Path(tempfile.gettempdir())/'nodebench-contents.png'),full_page=True)
            # The intended student sees previews and can download, the other cannot.
            context.add_cookies([{'name':'nb_session','value':'token1','url':info['url']}])
            page.reload();page.locator('.content-card').wait_for()
            assert not page.locator('#wsNewContent').is_visible()
            assert page.locator('[data-edit]').count()==0
            page.locator('[data-open]').click()
            page.locator('video.content-preview').wait_for()
            page.locator('video.content-preview').scroll_into_view_if_needed()
            page.locator('video.content-preview').evaluate('(el)=>el.load()')
            try:
                page.wait_for_function("document.querySelector('video.content-preview').readyState>=1",timeout=8000)
            except Exception:
                print(page.locator('video.content-preview').evaluate('(el)=>({error:el.error?.message,code:el.error?.code,network:el.networkState,src:el.currentSrc})'))
                print(context.request.get(info['url']+next(f['url'] for f in record['attachments'] if f['mimeType']=='video/webm')).status)
                raise
            assert page.locator('iframe.content-preview').get_attribute('title')=='Apostila.pdf'
            with page.expect_download() as event:
                page.locator('.content-attachment').filter(has_text='Guia.docx').get_by_role('link',name='Baixar',exact=True).click()
            assert event.value.suggested_filename=='Guia.docx'
            assert Path(event.value.path()).read_bytes()==b'Office document example'
            context.add_cookies([{'name':'nb_session','value':'token2','url':info['url']}])
            page.reload();page.get_by_text('Nenhum conteúdo disponível por enquanto.').wait_for()
            assert context.request.get(info['url']+record['attachments'][0]['url']).status==404
            # Updating recipients applies to already-issued attachment URLs.
            context.add_cookies([{'name':'nb_session','value':'token0','url':info['url']}])
            page.reload();page.locator('.content-card [data-edit]').click()
            form.locator('[name="audience"]').select_option('all')
            form.get_by_role('button',name='Salvar alterações',exact=True).click()
            page.locator('.content-card').wait_for()
            context.add_cookies([{'name':'nb_session','value':'token2','url':info['url']}])
            page.reload();page.locator('.content-card').wait_for()
            page.set_viewport_size({'width':425,'height':850})
            assert page.evaluate('document.documentElement.scrollWidth<=window.innerWidth+1')
            assert not errors,errors
            browser.close()
    finally:
        if server.poll() is None:
            server.stdin.write('stop\n');server.stdin.flush()
            try: server.wait(timeout=10)
            except subprocess.TimeoutExpired: server.terminate();server.wait(timeout=10)
        if server.returncode:
            print(server.stderr.read())
print('OK contents: real uploads, per-student selection, database URLs, disk storage, PDF/video preview, downloads, edit/reload, access changes and responsive layout')
