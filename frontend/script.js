document.addEventListener('DOMContentLoaded', () => {
    const $ = id => document.getElementById(id);
    const canvas = $('pipeline-canvas'), canvasContent = $('canvas-content'), svgLayer = $('svg-connections');
    const codeDisplay = $('generated-code-display'), emptyState = $('empty-state');
    const propertiesPanel = $('properties-panel'), propertiesContent = $('properties-content');
    const sidebarCategories = $('sidebar-categories'), snippetSearch = $('snippet-search');
    const authModal = $('auth-modal'), aiModal = $('ai-modal'), projectsDrawer = $('projects-drawer');
    const usernameInput = $('username'), passwordInput = $('password');
    const displayUsername = $('display-username'), userAvatar = $('user-avatar');
    const projectNameInput = $('project-name-input'), saveStatus = $('save-status');
    const projectsList = $('projects-list');

    let nodes=[], connections=[], masterRegistry=[], currentProjectId=null, isAuthModeLogin=true;
    let isPanning=false, panPos={x:0,y:0}, panOffset={x:0,y:0};
    let isDragging=false, isConnecting=false, currentDraggedNode=null, activePort=null, ghostLine=null, offset={x:0,y:0};

    const icons = {
        file:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><polyline points="13 2 13 9 20 9"/></svg>',
        chart:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20V10"/><path d="M18 20V4"/><path d="M6 20v-4"/></svg>',
        edit:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>',
        link:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
        trash:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
        scissors:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/><line x1="8.12" y1="8.12" x2="12" y2="12"/></svg>',
        clipboard:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/></svg>',
        download:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
        code:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
        globe:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
        database:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>',
        terminal:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg>',
        default:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/></svg>'
    };
    const icon = n => icons[n]||icons.default;

    // ===== AUTH =====
    async function checkAuth() {
        try {
            const r = await fetch('/user_status'); const d = await r.json();
            if(!d.logged_in) { authModal.style.display='flex'; }
            else { authModal.style.display='none'; displayUsername.textContent=d.username; userAvatar.textContent=d.username[0].toUpperCase(); loadProjects(); }
        } catch(e) { authModal.style.display='flex'; }
    }

    $('auth-submit').addEventListener('click', async () => {
        const ep = isAuthModeLogin ? '/login' : '/register';
        const r = await fetch(ep, {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({username:usernameInput.value, password:passwordInput.value})});
        const d = await r.json();
        if(r.ok) {
            if(isAuthModeLogin) { authModal.style.display='none'; displayUsername.textContent=usernameInput.value; userAvatar.textContent=usernameInput.value[0].toUpperCase(); loadProjects(); }
            else { alert('Registered! Please sign in.'); isAuthModeLogin=true; updateAuthUI(); }
        } else { alert(d.error||'Auth failed'); }
    });

    $('auth-toggle').addEventListener('click', e => { e.preventDefault(); isAuthModeLogin=!isAuthModeLogin; updateAuthUI(); });

    function updateAuthUI() {
        document.querySelector('.auth-header h2').textContent = isAuthModeLogin ? 'Sign in to OmniFlow' : 'Create Account';
        $('auth-subtitle').textContent = isAuthModeLogin ? 'Welcome back. Enter your details below.' : 'Join OmniFlow today.';
        $('auth-submit').textContent = isAuthModeLogin ? 'Sign in' : 'Register';
        $('auth-toggle').textContent = isAuthModeLogin ? 'Sign up' : 'Sign in';
    }

    $('logout-btn').addEventListener('click', async () => { await fetch('/logout'); location.reload(); });

    // ===== PROJECTS =====
    $('save-project-btn').addEventListener('click', async () => {
        saveStatus.textContent='Saving...';
        const state = { nodes: nodes.map(n=>({id:n.id,name:n.name,type:n.type,file:n.file,icon:n.icon,func:n.func,language:n.language,category:n.category,x:parseInt(n.el.style.left),y:parseInt(n.el.style.top),params:n.params,paramValues:n.paramValues})), connections };
        const r = await fetch('/projects',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:currentProjectId,name:projectNameInput.value,state})});
        if(r.ok){const d=await r.json();currentProjectId=d.id;saveStatus.textContent='Saved';}
    });

    $('open-projects-btn').addEventListener('click', () => { projectsDrawer.style.display='flex'; loadProjects(); });
    $('close-drawer').addEventListener('click', () => { projectsDrawer.style.display='none'; });
    $('new-project-btn').addEventListener('click', () => { currentProjectId=null; projectNameInput.value='Untitled Project'; clearCanvas(); });

    async function loadProjects() {
        const r = await fetch('/projects'); const d = await r.json();
        projectsList.innerHTML='';
        d.forEach(p => {
            const c = document.createElement('div'); c.className='project-card';
            c.innerHTML=`<div><h4>${p.name}</h4><span>${p.created_at||''}</span></div>`;
            c.addEventListener('click', async () => {
                const r2 = await fetch(`/project/${p.id}`); const d2 = await r2.json();
                if(r2.ok){currentProjectId=p.id; projectNameInput.value=d2.name; loadState(d2.state); projectsDrawer.style.display='none';}
            });
            projectsList.appendChild(c);
        });
    }

    // ===== REGISTRY & SIDEBAR =====
    async function loadRegistry() {
        const r = await fetch('/codesnippet/registry.json'); const d = await r.json();
        masterRegistry = d.snippets; renderSidebar(masterRegistry);
    }

    function renderSidebar(snippets, lang='all') {
        sidebarCategories.innerHTML='';
        const groups={};
        snippets.forEach(s => { if(lang!=='all' && s.language!==lang) return; if(!groups[s.category]) groups[s.category]=[]; groups[s.category].push(s); });
        for(const [cat,items] of Object.entries(groups)) {
            const d = document.createElement('div'); d.className='category';
            d.innerHTML=`<span class="category-label">${cat}</span>`;
            const list = document.createElement('div'); list.className='snippet-list';
            items.forEach(item => {
                const el = document.createElement('div'); el.className='snippet-item'; el.draggable=true;
                el.innerHTML=`<span class="node-icon">${icon(item.icon)}</span> ${item.name}`;
                el.addEventListener('dragstart', e => e.dataTransfer.setData('data', JSON.stringify(item)));
                list.appendChild(el);
            });
            d.appendChild(list); sidebarCategories.appendChild(d);
        }
    }

    snippetSearch.addEventListener('input', e => {
        const t = e.target.value.toLowerCase();
        document.querySelectorAll('.snippet-item').forEach(i => { i.style.display = i.textContent.toLowerCase().includes(t)?'flex':'none'; });
    });

    // Activity bar
    document.querySelectorAll('.activity-item[data-lang]').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.activity-item[data-lang]').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderSidebar(masterRegistry, btn.dataset.lang);
        });
    });

    // ===== NODE CREATION =====
    function createNode(name, type, file, x, y, ic, func, params, id, language='python', category='Default') {
        if(emptyState) emptyState.style.display='none';
        const nid = id || 'node-'+Date.now();
        const el = document.createElement('div'); el.className='node'; el.id=nid;
        el.style.left=x+'px'; el.style.top=y+'px';
        el.innerHTML=`<div class="node-header"><span class="node-icon">${icon(ic)}</span><span class="node-title">${name}</span><button class="node-delete-btn">×</button></div><div class="node-body">${(language||'python').toUpperCase()} • ${type}</div><div class="node-ports"><div class="port port-in" data-node="${nid}" data-type="in"></div><div class="port port-out" data-node="${nid}" data-type="out"></div></div>`;

        el.addEventListener('mousedown', e => {
            if(e.target.classList.contains('port')||e.target.classList.contains('node-delete-btn')) return;
            e.stopPropagation(); isDragging=true; currentDraggedNode=el;
            const r=el.getBoundingClientRect(); offset.x=e.clientX-r.left; offset.y=e.clientY-r.top;
            selectNode(nid);
        });

        el.querySelectorAll('.port').forEach(port => {
            port.addEventListener('mousedown', e => {
                e.stopPropagation();
                if(port.dataset.type==='out'){isConnecting=true;activePort=port;ghostLine=document.createElementNS('http://www.w3.org/2000/svg','path');ghostLine.setAttribute('class','connection-line ghost-line');svgLayer.appendChild(ghostLine);}
            });
            port.addEventListener('mouseup', () => {
                if(isConnecting && port.dataset.type==='in'){
                    const from=activePort.dataset.node, to=port.dataset.node;
                    if(from!==to){connections.push({from,to});updateConnections();genCode();}
                }
            });
        });

        el.querySelector('.node-delete-btn').addEventListener('click', e => {
            e.stopPropagation(); nodes=nodes.filter(n=>n.id!==nid);
            connections=connections.filter(c=>c.from!==nid&&c.to!==nid);
            el.remove(); updateConnections(); genCode();
            if(!nodes.length) emptyState.style.display='flex';
        });

        canvasContent.appendChild(el);
        const pv={}; if(params) params.forEach(p=>pv[p.name]=p.default);
        nodes.push({id:nid,el,type,name,file,icon:ic,func,params,paramValues:pv,language:language||'python',category:category||'Default'});
    }

    function selectNode(id) {
        document.querySelectorAll('.node').forEach(n=>n.classList.remove('selected'));
        const el=$( id); if(el) el.classList.add('selected');
        const node=nodes.find(n=>n.id===id);
        if(node&&node.params&&node.params.length>0){
            propertiesPanel.style.display='flex';
            let html='';
            node.params.forEach(p=>{html+=`<div class="prop-group"><label>${p.name}</label><input type="text" data-param="${p.name}" value="${node.paramValues[p.name]||''}"></div>`;});
            propertiesContent.innerHTML=html;
            propertiesContent.querySelectorAll('input').forEach(inp=>inp.addEventListener('input',e=>{node.paramValues[e.target.dataset.param]=e.target.value;genCode();}));
        } else { propertiesPanel.style.display='flex'; propertiesContent.innerHTML='<div class="empty-properties">No editable properties.</div>'; }
    }

    $('close-properties').addEventListener('click', () => { propertiesPanel.style.display='none'; });

    // ===== CANVAS INTERACTION =====
    canvas.addEventListener('mousedown', e => {
        if(e.target===canvas||e.target.id==='canvas-content'||e.target.id==='svg-connections'){isPanning=true;panPos={x:e.clientX,y:e.clientY};propertiesPanel.style.display='none';}
    });

    window.addEventListener('mousemove', e => {
        const cr=canvasContent.getBoundingClientRect();
        if(isPanning){panOffset.x+=e.clientX-panPos.x;panOffset.y+=e.clientY-panPos.y;panPos={x:e.clientX,y:e.clientY};canvasContent.style.transform=`translate(${panOffset.x}px,${panOffset.y}px)`;}
        if(isDragging&&currentDraggedNode){currentDraggedNode.style.left=(e.clientX-cr.left-offset.x)+'px';currentDraggedNode.style.top=(e.clientY-cr.top-offset.y)+'px';updateConnections();}
        if(isConnecting&&ghostLine){const pr=activePort.getBoundingClientRect();const x1=pr.left-cr.left+6,y1=pr.top-cr.top+6,x2=e.clientX-cr.left,y2=e.clientY-cr.top;ghostLine.setAttribute('d',`M ${x1} ${y1} C ${x1+60} ${y1}, ${x2-60} ${y2}, ${x2} ${y2}`);}
    });

    window.addEventListener('mouseup', () => {
        isPanning=false;isDragging=false;currentDraggedNode=null;
        if(isConnecting){if(ghostLine)ghostLine.remove();isConnecting=false;activePort=null;ghostLine=null;}
    });

    canvas.addEventListener('dragover', e=>e.preventDefault());
    canvas.addEventListener('drop', e => {
        e.preventDefault();
        try{const d=JSON.parse(e.dataTransfer.getData('data'));const r=canvasContent.getBoundingClientRect();createNode(d.name,d.type,d.file,e.clientX-r.left-110,e.clientY-r.top-30,d.icon,d.function,d.params,null,d.language,d.category);genCode();}catch(err){}
    });

    function updateConnections() {
        svgLayer.innerHTML='';
        connections.forEach(conn=>{
            const s=$(conn.from),e=$(conn.to); if(!s||!e) return;
            const p1=s.querySelector('.port-out').getBoundingClientRect(), p2=e.querySelector('.port-in').getBoundingClientRect(), c=canvasContent.getBoundingClientRect();
            const x1=p1.left-c.left+6,y1=p1.top-c.top+6,x2=p2.left-c.left+6,y2=p2.top-c.top+6;
            const path=document.createElementNS('http://www.w3.org/2000/svg','path');
            path.setAttribute('d',`M ${x1} ${y1} C ${x1+60} ${y1}, ${x2-60} ${y2}, ${x2} ${y2}`);
            path.setAttribute('class','connection-line'); svgLayer.appendChild(path);
        });
    }

    function genCode() {
        if(!nodes.length){codeDisplay.textContent='# Canvas is empty';return;}
        let code='# OmniFlow Generated Output\n';
        nodes.forEach(n=>{
            code+=`\n# [${(n.language||'python').toUpperCase()}] ${n.name}\n# Function: ${n.func}\n`;
            if(n.paramValues) for(let k in n.paramValues) code+=`# ${k}: ${n.paramValues[k]}\n`;
        });
        codeDisplay.textContent=code;
    }

    function loadState(state) {
        nodes.forEach(n=>n.el.remove()); nodes=[]; connections=state.connections||[];
        if(state.nodes&&state.nodes.length>0) emptyState.style.display='none';
        (state.nodes||[]).forEach(n=>{createNode(n.name,n.type,n.file,n.x,n.y,n.icon,n.func,n.params,n.id,n.language,n.category);const nd=nodes.find(x=>x.id===n.id);if(nd&&n.paramValues)nd.paramValues=n.paramValues;});
        updateConnections(); genCode();
    }

    function clearCanvas(){nodes.forEach(n=>n.el.remove());nodes=[];connections=[];updateConnections();codeDisplay.textContent='# Canvas is empty';emptyState.style.display='flex';}

    // ===== TOOLBAR =====
    $('clear-canvas').addEventListener('click', clearCanvas);
    $('generate-code-btn').addEventListener('click', genCode);
    $('export-app-btn').addEventListener('click', async () => {
        const r=await fetch('/export',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:codeDisplay.textContent,files:nodes.map(n=>n.file)})});
        const b=await r.blob();const u=URL.createObjectURL(b);const a=document.createElement('a');a.href=u;a.download='omniflow_project.zip';a.click();
    });

    // ===== AI MODAL =====
    $('ai-builder-btn').addEventListener('click', () => { aiModal.style.display='flex'; $('ai-prompt').focus(); });
    $('ai-cancel').addEventListener('click', () => { aiModal.style.display='none'; });
    $('ai-submit').addEventListener('click', async () => {
        const p=$('ai-prompt').value.trim(); if(!p)return;
        $('ai-submit').disabled=true; $('ai-submit').textContent='Generating...';
        try{const r=await fetch('/ai_build',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prompt:p})});const d=await r.json();if(d.pipeline)loadState(d.pipeline);aiModal.style.display='none';$('ai-prompt').value='';}catch(e){alert('AI error');}
        $('ai-submit').disabled=false; $('ai-submit').textContent='Generate Pipeline';
    });

    // ===== CHAT WIDGET =====
    $('chat-header-area').addEventListener('click', () => $('ai-chat-widget').classList.toggle('collapsed'));
    $('chat-send-btn').addEventListener('click', sendChat);
    $('chat-input-field').addEventListener('keypress', e => { if(e.key==='Enter') sendChat(); });

    async function sendChat(){
        const inp=$('chat-input-field'), text=inp.value.trim(); if(!text)return;
        addMsg(text,false); inp.value='';
        try{const r=await fetch('/ai_build',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prompt:text})});const d=await r.json();addMsg(d.message||'Done.',true);if(d.pipeline)loadState(d.pipeline);}catch(e){addMsg('Connection error.',true);}
    }
    function addMsg(t,ai){const d=document.createElement('div');d.className='message '+(ai?'ai-message':'user-message');d.textContent=t;$('chat-messages').appendChild(d);$('chat-messages').scrollTop=9999;}

    // ===== THEME =====
    $('theme-toggle-btn').addEventListener('click', () => {
        const t=document.documentElement.getAttribute('data-theme')==='light'?'dark':'light';
        document.documentElement.setAttribute('data-theme',t); localStorage.setItem('theme',t);
    });
    const st=localStorage.getItem('theme'); if(st) document.documentElement.setAttribute('data-theme',st);

    // ===== INIT =====
    loadRegistry(); checkAuth();
});
