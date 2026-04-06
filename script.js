// ============ STATE ============
const DAYS = ['Segunda','Terça','Quarta','Quinta','Sexta','Sábado','Domingo'];
const HOURS = [];
for(let h=6;h<=22;h++) HOURS.push(`${h}h`);

const movData = {
  'Segunda':[20,35,55,70,65,50,40,30,25,40,60,80,85,75,60,45,35],
  'Terça':  [18,30,50,65,60,48,38,28,22,38,58,78,82,72,58,42,32],
  'Quarta': [22,38,58,72,68,52,42,32,27,42,62,82,87,77,62,47,37],
  'Quinta': [20,35,55,70,65,50,40,30,25,40,60,80,85,75,60,45,35],
  'Sexta':  [25,42,62,75,70,55,45,35,30,45,65,85,88,78,65,50,40],
  'Sábado': [30,55,80,90,85,70,55,40,30,25,20,15,10,8,5,5,5],
  'Domingo':[25,45,70,85,80,65,50,35,25,20,15,10,8,5,5,5,5]
};
let selectedDay = 'Segunda';
let adminSelectedDay = 'Segunda';
let movChart, adminMovChart, reportPlanosChart, reportMovChart, reportMatriculasChart;
let adminLoggedIn = false;

// ============ NAV ============
function toggleMenu() {
  const m = document.getElementById('mobileMenu');
  m.style.display = m.style.display === 'block' ? 'none' : 'block';
}

// ============ SCROLL ANIMATIONS ============
const observer = new IntersectionObserver(entries => {
  entries.forEach(e => { if(e.isIntersecting) e.target.classList.add('visible'); });
}, {threshold:0.1});
document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));

// ============ MOVEMENT CHART (PUBLIC) ============
function getBarColors(data) {
  return data.map(v => v < 40 ? '#4CAF50' : v < 70 ? '#FFC107' : '#FF5722');
}

function initMovChart() {
  const ctx = document.getElementById('movChart').getContext('2d');
  movChart = new Chart(ctx, {
    type:'bar',
    data:{
      labels:HOURS,
      datasets:[{
        data:movData[selectedDay],
        backgroundColor:getBarColors(movData[selectedDay]),
        borderRadius:4,
        borderSkipped:false
      }]
    },
    options:{
      responsive:true, maintainAspectRatio:false,
      plugins:{legend:{display:false},tooltip:{callbacks:{label:c=>`Movimento: ${c.raw}%`}}},
      scales:{
        x:{grid:{color:'rgba(255,255,255,0.05)'},ticks:{color:'#888',font:{family:'Barlow'}}},
        y:{min:0,max:100,grid:{color:'rgba(255,255,255,0.05)'},ticks:{color:'#888',font:{family:'Barlow'},callback:v=>v+'%'}}
      }
    }
  });
}

function buildDaySelector(containerId, onSelect) {
  const c = document.getElementById(containerId);
  c.innerHTML = '';
  DAYS.forEach(day => {
    const btn = document.createElement('button');
    btn.className = 'day-btn' + (day === (containerId==='daySelector'?selectedDay:adminSelectedDay) ? ' active' : '');
    btn.textContent = day;
    btn.onclick = () => {
      c.querySelectorAll('.day-btn').forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      onSelect(day);
    };
    c.appendChild(btn);
  });
}

function updateMovChart(day) {
  selectedDay = day;
  const d = movData[day];
  movChart.data.datasets[0].data = d;
  movChart.data.datasets[0].backgroundColor = getBarColors(d);
  movChart.update();
}

// ============ ADMIN ============
function openAdmin() {
  document.getElementById('admin-overlay').style.display = 'block';
  document.body.style.overflow = 'hidden';
}
function closeAdmin() {
  document.getElementById('admin-overlay').style.display = 'none';
  document.body.style.overflow = '';
}
function doLogin() {
  const u = document.getElementById('loginUser').value;
  const p = document.getElementById('loginPass').value;
  if(u==='admin' && p==='admin123') {
    document.getElementById('adminLogin').style.display = 'none';
    document.getElementById('adminDash').style.display = 'block';
    if(!adminLoggedIn) { adminLoggedIn=true; initAdmin(); }
  } else {
    document.getElementById('loginError').style.display = 'block';
    setTimeout(()=>document.getElementById('loginError').style.display='none',3000);
  }
}
function doLogout() {
  document.getElementById('adminLogin').style.display = 'flex';
  document.getElementById('adminDash').style.display = 'none';
  document.getElementById('loginUser').value='';
  document.getElementById('loginPass').value='';
}
function showTab(id, btn) {
  document.querySelectorAll('.admin-section').forEach(s=>s.classList.remove('active'));
  document.querySelectorAll('.admin-tab').forEach(b=>b.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  btn.classList.add('active');
}

function initAdmin() {
  buildDaySelector('adminDaySelector', day => {
    adminSelectedDay = day;
    buildMovEditor();
    updateAdminMovChart();
  });
  buildMovEditor();
  initAdminMovChart();
  populateAlunosTable();
  initReportCharts();
}

function buildMovEditor() {
  const grid = document.getElementById('movEditorGrid');
  const data = movData[adminSelectedDay];
  grid.innerHTML = '';
  HOURS.forEach((h,i) => {
    const div = document.createElement('div');
    div.className = 'mov-item';
    div.innerHTML = `
      <label>${h}</label>
      <input type="range" min="0" max="100" value="${data[i]}" oninput="updateMovVal(${i},this.value)">
      <div class="mov-val">${data[i]}%</div>
    `;
    grid.appendChild(div);
  });
}

function updateMovVal(i, val) {
  movData[adminSelectedDay][i] = parseInt(val);
  const items = document.querySelectorAll('.mov-item .mov-val');
  if(items[i]) items[i].textContent = val + '%';
  updateAdminMovChart();
}

function initAdminMovChart() {
  const ctx = document.getElementById('adminMovChart').getContext('2d');
  const d = movData[adminSelectedDay];
  adminMovChart = new Chart(ctx, {
    type:'bar',
    data:{
      labels:HOURS,
      datasets:[{data:d,backgroundColor:getBarColors(d),borderRadius:3}]
    },
    options:{
      responsive:true,maintainAspectRatio:false,
      plugins:{legend:{display:false}},
      scales:{
        x:{grid:{color:'rgba(255,255,255,0.05)'},ticks:{color:'#888',font:{size:11}}},
        y:{min:0,max:100,grid:{color:'rgba(255,255,255,0.05)'},ticks:{color:'#888',callback:v=>v+'%'}}
      }
    }
  });
}

function updateAdminMovChart() {
  if(!adminMovChart) return;
  const d = movData[adminSelectedDay];
  adminMovChart.data.datasets[0].data = d;
  adminMovChart.data.datasets[0].backgroundColor = getBarColors(d);
  adminMovChart.update();
}

function saveMovement() {
  // Atualiza o gráfico público também
  if(movChart) {
    const d = movData[selectedDay];
    movChart.data.datasets[0].data = d;
    movChart.data.datasets[0].backgroundColor = getBarColors(d);
    movChart.update();
  }
  const s = document.getElementById('saveSuccess');
  s.style.display = 'inline';
  setTimeout(()=>s.style.display='none',3000);
}

function populateAlunosTable() {
  const alunos = [
    {n:'Ana Silva',p:'Semestral',i:'01/01/2025',v:'30/06/2025',u:'Unid. 1',s:'Ativo'},
    {n:'Carlos Mendes',p:'Anual',i:'15/02/2025',v:'14/02/2026',u:'Unid. 2',s:'Ativo'},
    {n:'Fernanda Lima',p:'Mensal',i:'01/04/2025',v:'30/04/2025',u:'Unid. 1',s:'Pendente'},
    {n:'Roberto Santos',p:'Semestral',i:'10/01/2025',v:'09/07/2025',u:'Unid. 3',s:'Ativo'},
    {n:'Mariana Costa',p:'Mensal',i:'01/04/2025',v:'30/04/2025',u:'Unid. 2',s:'Gympass'},
    {n:'Pedro Alves',p:'Anual',i:'01/03/2025',v:'28/02/2026',u:'Unid. 1',s:'Ativo'},
    {n:'Juliana Ramos',p:'Semestral',i:'15/01/2025',v:'14/07/2025',u:'Unid. 1',s:'Ativo'},
    {n:'Thiago Oliveira',p:'Mensal',i:'20/03/2025',v:'19/04/2025',u:'Unid. 2',s:'Ativo'},
  ];
  const tb = document.getElementById('alunosTable');
  tb.innerHTML = alunos.map((a,i)=>`
    <tr>
      <td style="color:var(--text-muted)">${i+1}</td>
      <td style="font-weight:500">${a.n}</td>
      <td><span class="badge ${a.p==='Mensal'?'badge-blue':a.p==='Semestral'?'badge-green':'badge-yellow'}">${a.p}</span></td>
      <td style="color:var(--text-muted)">${a.i}</td>
      <td style="color:var(--text-muted)">${a.v}</td>
      <td style="color:var(--text-muted)">${a.u}</td>
      <td><span class="badge ${a.s==='Ativo'?'badge-green':a.s==='Pendente'?'badge-yellow':'badge-blue'}">${a.s}</span></td>
    </tr>
  `).join('');
}

function initReportCharts() {
  // Planos
  new Chart(document.getElementById('reportPlanosChart').getContext('2d'),{
    type:'doughnut',
    data:{
      labels:['Semestral','Anual','Mensal'],
      datasets:[{data:[42,35,23],backgroundColor:['#FFD600','#1565C0','#4CAF50'],borderWidth:0}]
    },
    options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{position:'right',labels:{color:'#888',font:{family:'Barlow'}}}}}
  });

  // Movimento semanal
  const avgMov = HOURS.map((_,i)=>Math.round(DAYS.reduce((sum,d)=>sum+movData[d][i],0)/DAYS.length));
  new Chart(document.getElementById('reportMovChart').getContext('2d'),{
    type:'line',
    data:{
      labels:HOURS,
      datasets:[{label:'Média Semanal',data:avgMov,borderColor:'#FFD600',backgroundColor:'rgba(255,214,0,0.1)',fill:true,tension:0.4,pointRadius:2}]
    },
    options:{
      responsive:true,maintainAspectRatio:false,
      plugins:{legend:{display:false}},
      scales:{
        x:{grid:{color:'rgba(255,255,255,0.05)'},ticks:{color:'#888',font:{size:10}}},
        y:{min:0,max:100,grid:{color:'rgba(255,255,255,0.05)'},ticks:{color:'#888',callback:v=>v+'%'}}
      }
    }
  });

  // Matrículas por mês
  new Chart(document.getElementById('reportMatriculasChart').getContext('2d'),{
    type:'bar',
    data:{
      labels:['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'],
      datasets:[{data:[18,22,25,28,0,0,0,0,0,0,0,0],backgroundColor:HOURS.map((_,i)=>i<4?'#1565C0':'#333'),borderRadius:4}]
    },
    options:{
      responsive:true,maintainAspectRatio:false,
      plugins:{legend:{display:false}},
      scales:{
        x:{grid:{display:false},ticks:{color:'#888'}},
        y:{grid:{color:'rgba(255,255,255,0.05)'},ticks:{color:'#888',callback:v=>v+' alunos'}}
      }
    }
  });
}

// ============ INIT ============
window.onload = function() {
  buildDaySelector('daySelector', updateMovChart);
  initMovChart();
  // Update current movement indicator
  const now = new Date().getHours();
  const idx = Math.max(0,Math.min(now-6,HOURS.length-1));
  const today = DAYS[new Date().getDay()===0?6:new Date().getDay()-1];
  const val = movData[today]?.[idx] || 50;
  const el = document.getElementById('currentMovement');
  if(el) el.textContent = val + '%';
};

// Expose openAdmin for footer link
window.openAdmin = openAdmin;

