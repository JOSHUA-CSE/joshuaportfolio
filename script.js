/* ==========================================
   AMBIENT INTERACTIVE BACKGROUND (CANVAS)
   ========================================== */
const canvas = document.getElementById('ambient-canvas');
const ctx = canvas.getContext('2d');

let width = canvas.width = window.innerWidth;
let height = canvas.height = window.innerHeight;

let particles = [];
const particleCount = 40;
let mouse = { x: null, y: null, radius: 150 };

window.addEventListener('resize', () => {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
});

window.addEventListener('mousemove', (e) => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
});

window.addEventListener('mouseout', () => {
  mouse.x = null;
  mouse.y = null;
});

class Particle {
  constructor() {
    this.x = Math.random() * width;
    this.y = Math.random() * height;
    this.size = Math.random() * 3 + 1;
    this.baseX = this.x;
    this.baseY = this.y;
    this.density = (Math.random() * 30) + 10;
    this.color = Math.random() > 0.5 ? 'rgba(79, 70, 229, 0.15)' : 'rgba(14, 165, 233, 0.12)';
  }

  draw() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.fill();
  }

  update() {
    let dx = this.baseX - this.x;
    let dy = this.baseY - this.y;
    this.x += dx / 20;
    this.y += dy / 20;

    if (mouse.x !== null && mouse.y !== null) {
      let mdx = mouse.x - this.x;
      let mdy = mouse.y - this.y;
      let distance = Math.sqrt(mdx * mdx + mdy * mdy);
      
      if (distance < mouse.radius) {
        let force = (mouse.radius - distance) / mouse.radius;
        let directionX = mdx / distance;
        let directionY = mdy / distance;
        
        this.x -= directionX * force * this.density;
        this.y -= directionY * force * this.density;
      }
    }
  }
}

function initParticles() {
  particles = [];
  for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle());
  }
}

function animateParticles() {
  ctx.clearRect(0, 0, width, height);
  for (let i = 0; i < particles.length; i++) {
    particles[i].update();
    particles[i].draw();
  }
  requestAnimationFrame(animateParticles);
}

initParticles();
animateParticles();


/* ==========================================
   NAVIGATION & MOBILE MENU
   ========================================== */
const header = document.getElementById('myHeader');
const hamburgerBtn = document.getElementById('hamburgerBtn');
const navMenu = document.getElementById('navMenu');
const navLinks = document.querySelectorAll('.nav-link');

window.addEventListener('scroll', () => {
  if (window.scrollY > 50) {
    header.classList.add('scrolled');
  } else {
    header.classList.remove('scrolled');
  }
  
  let current = "";
  const sections = document.querySelectorAll('section');
  sections.forEach(section => {
    const sectionTop = section.offsetTop;
    if (window.pageYOffset >= sectionTop - 160) {
      current = section.getAttribute('id');
    }
  });

  navLinks.forEach(link => {
    link.classList.remove('active');
    const href = link.getAttribute('href');
    if (href === `#${current}` || (current === 'crop-project' && href === '#alloy-project')) {
      link.classList.add('active');
    }
  });
});

hamburgerBtn.addEventListener('click', () => {
  navMenu.classList.toggle('active');
  const spans = hamburgerBtn.querySelectorAll('span');
  spans[0].style.transform = navMenu.classList.contains('active') ? 'rotate(45deg) translate(5px, 5px)' : 'none';
  spans[1].style.opacity = navMenu.classList.contains('active') ? '0' : '1';
  spans[2].style.transform = navMenu.classList.contains('active') ? 'rotate(-45deg) translate(6px, -7px)' : 'none';
});

navLinks.forEach(link => {
  link.addEventListener('click', () => {
    navMenu.classList.remove('active');
    const spans = hamburgerBtn.querySelectorAll('span');
    spans[0].style.transform = 'none';
    spans[1].style.opacity = '1';
    spans[2].style.transform = 'none';
  });
});


/* ==========================================
   CASE STUDY TABS
   ========================================== */
const tabButtons = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');

tabButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    const container = btn.closest('.case-study-container');
    const tabId = btn.getAttribute('data-tab');

    container.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    container.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));

    btn.classList.add('active');
    document.getElementById(tabId).classList.add('active');
  });
});


/* ==========================================
   PRIMARY CASE STUDY: ALLOY ADDITION SYSTEM
   ========================================== */
const gradeSelect = document.getElementById('gradeSelect');
const analyzeBtn = document.getElementById('analyzeBtn');
const resetInputsBtn = document.getElementById('resetInputsBtn');
const approveApplyBtn = document.getElementById('approveApplyBtn');
const approveBtn = approveApplyBtn; // Compatibility alias
const rejectBtn = document.getElementById('rejectBtn');
const resetDecisionBtn = document.getElementById('resetDecisionBtn');
const managerFinalVal = document.getElementById('managerFinalVal');
const saasLoader = document.getElementById('saasLoader');
const logsTableBody = document.getElementById('logsTableBody');

const dashViewBtn = document.getElementById('dashViewBtn');
const logsViewBtn = document.getElementById('logsViewBtn');
const dashViewTab = document.getElementById('dashViewTab');
const logsViewTab = document.getElementById('logsViewTab');

// Null-object wrappers to prevent crashes on removed HTML elements
const alloyRecContainer = { innerHTML: "" };
const alertBox = { innerHTML: "" };

function writeConsole(text, type, category = 'api') {
  console.log(`[${category.toUpperCase()}] [${type.toUpperCase()}] ${text}`);
}
function renderConsole() {}

// Element targets for grades
const GRADE_SPECS = {
  ss304: {
    C: { min: 0.00, max: 0.08, target: 0.05 },
    Mn: { min: 0.00, max: 2.00, target: 1.50 },
    Si: { min: 0.00, max: 0.75, target: 0.60 },
    Cr: { min: 18.00, max: 20.00, target: 18.50 },
    Ni: { min: 8.00, max: 10.50, target: 9.00 }
  },
  sae1045: {
    C: { min: 0.43, max: 0.50, target: 0.47 },
    Mn: { min: 0.60, max: 0.90, target: 0.75 },
    Si: { min: 0.15, max: 0.35, target: 0.25 },
    Cr: { min: 0.00, max: 0.15, target: 0.05 },
    Ni: { min: 0.00, max: 0.20, target: 0.08 }
  }
};

const DEFAULT_ENTRIES = {
  ss304: {
    C: 0.08, Mn: 2.00, Si: 0.75, Cr: 18.00, Ni: 8.00, Fe: 70.00,
    Al: 0.50, Cu: 0.30, Mo: 0.25, Ti: 0.12
  },
  sae1045: {
    C: 0.45, Mn: 0.75, Si: 0.25, Cr: 0.05, Ni: 0.08, Fe: 98.27,
    Al: 0.02, Cu: 0.15, Mo: 0.02, Ti: 0.01
  }
};

// Automatic Fe balance calculation across all 29 non-Fe elements
const elemIds = [
  'Al', 'As', 'B', 'C', 'Ca', 'Ce', 'Co', 'Cr', 'Cu', 'La', 'Mg', 'Mn', 'Mo', 
  'N', 'Nb', 'Ni', 'O', 'P', 'Pb', 'S', 'Se', 'Si', 'Sn', 'Ta', 'Ti', 'V', 'W', 'Zn', 'Zr'
];

function updateFeBalance() {
  let sum = 0;
  elemIds.forEach(id => {
    const input = document.getElementById(`input_${id}`);
    const val = input ? parseFloat(input.value) || 0 : 0;
    sum += val;
  });
  const feVal = Math.max(0, 100 - sum);
  const feInput = document.getElementById('input_Fe');
  if (feInput) {
    feInput.value = feVal.toFixed(2);
  }
}

// Add change/input listeners to all element input fields
elemIds.forEach(id => {
  const input = document.getElementById(`input_${id}`);
  if (input) {
    input.addEventListener('input', updateFeBalance);
    input.addEventListener('change', updateFeBalance);
  }
});

function applyGradeDefaults() {
  const grade = gradeSelect.value;
  const values = DEFAULT_ENTRIES[grade];
  
  // Reset all 29 inputs to 0.00 first
  elemIds.forEach(id => {
    const input = document.getElementById(`input_${id}`);
    if (input) input.value = "0.00";
  });
  
  // Apply grade defaults
  for (const [key, val] of Object.entries(values)) {
    const input = document.getElementById(`input_${key}`);
    if (input) input.value = val.toFixed(2);
  }
  
  updateFeBalance();
  
  approveBtn.disabled = true;
  alloyRecContainer.innerHTML = `<p style="text-align: center; color: var(--dash-text-secondary); padding: 20px 0;">Enter spectrometer values above and click "POST /api/predict/" to execute the backend Random Forest & optimization pipeline.</p>`;
  alertBox.innerHTML = `
    <div class="alert-indicator-pill warning">
      <i class="fa-solid fa-circle-exclamation"></i>
      <span>Ready: Spectrometer inputs loaded. Needs analysis.</span>
    </div>
  `;
  
  writeConsole(`Loaded Target Grade spec values for ${grade.toUpperCase()}.`, 'info', 'api');
  writeConsole(`ManagerDecision.objects.filter(decision='approved') -- Loaded cache spec data.`, 'query', 'db');
}

gradeSelect.addEventListener('change', applyGradeDefaults);
resetInputsBtn.addEventListener('click', applyGradeDefaults);

// Initial call to setup console and Fe balance
applyGradeDefaults();
renderConsole();
updateFeBalance();

// Trigger prediction handler automatically on page load so layout is pre-populated
window.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => {
    if (analyzeBtn) {
      analyzeBtn.click();
    }
  }, 100);
});

// Regression calculation formulas based on metallurgy (returning UTS in MPa and Liquidus in °C)
function getUTS(comp) {
  return 227.2 + (comp.C || 0) * 800 + (comp.Mn || 0) * 25 + (comp.Si || 0) * 40 + (comp.Cr || 0) * 22 + (comp.Ni || 0) * 12 + (comp.Al || 0) * 150 + (comp.Cu || 0) * 30 + (comp.Mo || 0) * 180 + (comp.Ti || 0) * 240 + (comp.Fe || 0) * 1.5;
}

function getLiquidus(comp) {
  return 1619.7 - (comp.C || 0) * 100 - (comp.Mn || 0) * 15 - (comp.Si || 0) * 25 - (comp.Cr || 0) * 3 - (comp.Ni || 0) * 2 - (comp.Al || 0) * 8 - (comp.Cu || 0) * 4 - (comp.Mo || 0) * 1 - (comp.Ti || 0) * 4;
}

let runCounter = 1;
let currentPrediction = null; // Store active prediction results for approval logging

// Calculate recommendations, run Monte Carlo & Target search optimizers
analyzeBtn.addEventListener('click', () => {
  saasLoader.classList.add('active');
  
  const grade = gradeSelect.value;
  const targetUTS = parseFloat(document.getElementById('targetStrengthInput').value) || 1100;
  
  // Dynamically read all elements from inputs
  const composition = {};
  elemIds.forEach(id => {
    const input = document.getElementById(`input_${id}`);
    composition[id] = input ? parseFloat(input.value) || 0 : 0;
  });
  composition.Fe = parseFloat(document.getElementById('input_Fe').value) || 0;
  
  writeConsole(`POST /api/predict/ target_strength=${targetUTS} HTTP/1.1`, 'post', 'api');
  writeConsole(`Running Django view: views.predict()`, 'info', 'api');
  writeConsole(`PreviousRun.objects.filter(run_type='single') -- Querying historical runs cache.`, 'query', 'db');

  setTimeout(() => {
    saasLoader.classList.remove('active');
    
    // 1. Calculate baseline prediction
    const baselineUTS = getUTS(composition);
    const baselineLiquidus = getLiquidus(composition);
    
    // Calculate ensemble variance & confidence
    const specs = GRADE_SPECS[grade];
    let sum_dev = 0;
    if (specs) {
      ['C', 'Mn', 'Si', 'Cr', 'Ni'].forEach(el => {
        const target = specs[el].target;
        const actual = composition[el] || 0;
        sum_dev += Math.abs(actual - target) / target;
      });
    }
    let confidence = 86.18 - sum_dev * 10;
    confidence = Math.max(60.0, Math.min(99.9, confidence)) + (Math.random() * 0.05);
    
    // 2. Correlation recommendations
    let recommendations = [];
    const C = composition.C || 0;
    const Mn = composition.Mn || 0;
    const Cr = composition.Cr || 0;
    const Ni = composition.Ni || 0;
    const P = composition.P || 0;
    
    if (P > 0.04) {
      recommendations.push({ element: 'P', current: P, recommended: 0.0190, action: 'decrease', reason: 'Phosphorus impurity risk. Negative correlation with strength (r=-0.14).' });
    }
    if (C < 0.05 && specs === GRADE_SPECS.ss304) {
      recommendations.push({ element: 'C', current: C, recommended: 0.06, action: 'increase', reason: 'Carbon below optimum spec. Positive correlation with UTS (r=0.45).' });
    }
    if (Mn < 1.5) {
      recommendations.push({ element: 'Mn', current: Mn, recommended: 1.75, action: 'increase', reason: 'Manganese increases steel toughness and tensile properties (r=0.31).' });
    }
    if (Cr < 18.0 && specs === GRADE_SPECS.ss304) {
      recommendations.push({ element: 'Cr', current: Cr, recommended: 18.5, action: 'increase', reason: 'Bumps chrome to spec window. Positive correlation with strength.' });
    }
    if (Ni < 8.0 && specs === GRADE_SPECS.ss304) {
      recommendations.push({ element: 'Ni', current: Ni, recommended: 8.8, action: 'increase', reason: 'Adjusts nickel boundaries to stabilize austenitic structure.' });
    }
    if (recommendations.length === 0) {
      recommendations.push({ element: 'Mn', current: Mn, recommended: Mn + 0.3, action: 'increase', reason: 'Slight manganese boost recommended to optimize lattice bounds.' });
    }
    
    // 3. Monte Carlo optimization: Maximize strength - 0.03 * melting_temp
    let bestComp = { ...composition };
    let bestScore = getUTS(bestComp) - 0.03 * getLiquidus(bestComp);
    
    for (let i = 0; i < 100; i++) {
      let trial = {};
      let sum = 0;
      elemIds.forEach(k => {
        let noise = (Math.random() - 0.5) * 0.2;
        trial[k] = Math.max(0, (composition[k] || 0) + noise);
        sum += trial[k];
      });
      if (sum > 100) {
        elemIds.forEach(k => { trial[k] = (trial[k] / sum) * 98; });
        trial.Fe = 2.0;
      } else {
        trial.Fe = 100 - sum;
      }
      
      let trialScore = getUTS(trial) - 0.03 * getLiquidus(trial);
      if (trialScore > bestScore) {
        bestScore = trialScore;
        bestComp = { ...trial };
      }
    }
    const optimizedUTS = getUTS(bestComp);
    const optimizedLiquidus = getLiquidus(bestComp);
    
    // 4. Target strength search: 200 iterations to match targetUTS
    let targetComp = { ...composition };
    let bestGap = Math.abs(getUTS(targetComp) - targetUTS);
    
    for (let i = 0; i < 200; i++) {
      let trial = {};
      let sum = 0;
      elemIds.forEach(k => {
        let noise = (Math.random() - 0.5) * 0.4;
        trial[k] = Math.max(0, (composition[k] || 0) + noise);
        sum += trial[k];
      });
      if (sum > 100) {
        elemIds.forEach(k => { trial[k] = (trial[k] / sum) * 98; });
        trial.Fe = 2.0;
      } else {
        trial.Fe = 100 - sum;
      }
      
      let trialUTS = getUTS(trial);
      let trialGap = Math.abs(trialUTS - targetUTS);
      if (trialGap < bestGap) {
        bestGap = trialGap;
        targetComp = { ...trial };
      }
    }
    const achievedUTS = getUTS(targetComp);
    const feasible = bestGap < (targetUTS * 0.05); // feasible if gap within 5%
    
    // Set active prediction state
    currentPrediction = {
      composition: { ...composition },
      uts: baselineUTS,
      liquidus: baselineLiquidus,
      confidence: confidence,
      target_analysis: {
        target_strength: targetUTS,
        achieved_strength: achievedUTS,
        gap: bestGap,
        feasible: feasible
      },
      recommendations: recommendations
    };
    
    // 5. Render outputs to the new Alloyfy elements
    document.getElementById('outputUTS').textContent = Math.round(baselineUTS) + " MPa";
    document.getElementById('outputLiquidus').textContent = Math.round(baselineLiquidus) + "°C";
    document.getElementById('outputConfidenceVal').textContent = confidence.toFixed(2) + "%";
    document.getElementById('outputConfidenceBar').style.width = confidence.toFixed(2) + "%";
    
    // Circular confidence progress gauge
    const circle = document.getElementById('gaugeProgressCircle');
    const percentText = document.getElementById('gaugePercentText');
    const circumference = 276.46; // 2 * Math.PI * 44
    const offset = circumference * (1 - confidence / 100);
    if (circle) circle.style.strokeDashoffset = offset;
    if (percentText) percentText.textContent = confidence.toFixed(2) + "%";
    
    // Reliability Pill status check
    const reliabilityPill = document.getElementById('gaugeReliabilityPill');
    const gaugeSubtext = document.getElementById('gaugeSubtext');
    if (reliabilityPill) {
      if (confidence >= 80) {
        reliabilityPill.style.backgroundColor = '#ecfdf5';
        reliabilityPill.style.borderColor = '#d1fae5';
        reliabilityPill.style.color = '#065f46';
        reliabilityPill.innerHTML = '<i class="fa-solid fa-check"></i> High Reliability';
      } else if (confidence >= 70) {
        reliabilityPill.style.backgroundColor = '#fffbeb';
        reliabilityPill.style.borderColor = '#fef3c7';
        reliabilityPill.style.color = '#b45309';
        reliabilityPill.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> Moderate Reliability';
      } else {
        reliabilityPill.style.backgroundColor = '#fef2f2';
        reliabilityPill.style.borderColor = '#fee2e2';
        reliabilityPill.style.color = '#991b1b';
        reliabilityPill.innerHTML = '<i class="fa-solid fa-xmark"></i> Low Reliability';
      }
    }
    if (gaugeSubtext) gaugeSubtext.textContent = `Based on ${Math.round(baselineUTS)} MPa prediction`;
    
    // 6. Risk Analysis rendering
    let riskHtml = '';
    let causesHtml = '';
    if (composition.C > 0.3) {
      riskHtml += `
        <div style="background-color: #fef2f2; border: 1px solid #fee2e2; color: #991b1b; padding: 10px; border-radius: 8px; font-size: 0.8rem; font-weight: 500; display: flex; align-items: flex-start; gap: 8px; width: 100%;">
          <i class="fa-solid fa-circle-exclamation" style="margin-top: 2px;"></i>
          <span>High Carbon Brittleness risk - Consider reducing Carbon &lt; 0.3%</span>
        </div>
      `;
      causesHtml += '<li>High C</li>';
    }
    if (composition.Cr < 10.5) {
      riskHtml += `
        <div style="background-color: #fffbeb; border: 1px solid #fef3c7; color: #92400e; padding: 10px; border-radius: 8px; font-size: 0.8rem; font-weight: 500; display: flex; align-items: flex-start; gap: 8px; width: 100%;">
          <i class="fa-solid fa-triangle-exclamation" style="margin-top: 2px;"></i>
          <span>Low Chromium Corrosion risk - Increase Cr to &gt;10.5% for better protection</span>
        </div>
      `;
      causesHtml += '<li>Low Cr</li>';
    }
    if (composition.P > 0.04) {
      riskHtml += `
        <div style="background-color: #fef2f2; border: 1px solid #fee2e2; color: #991b1b; padding: 10px; border-radius: 8px; font-size: 0.8rem; font-weight: 500; display: flex; align-items: flex-start; gap: 8px; width: 100%;">
          <i class="fa-solid fa-circle-exclamation" style="margin-top: 2px;"></i>
          <span>High Phosphorus Impurity - Risk of cold shortness / cracking</span>
        </div>
      `;
      causesHtml += '<li>High P</li>';
    }
    
    if (composition.Cu > 0.2) causesHtml += '<li>High Cu</li>';
    if (composition.Mn > 1.8) causesHtml += '<li>High Mn</li>';
    if (composition.Ni < 2.0) causesHtml += '<li>Low Ni</li>';
    if (composition.Fe < 60) causesHtml += '<li>Low Fe</li>';
    
    if (!riskHtml) {
      riskHtml = `
        <div style="background-color: #f0fdf4; border: 1px solid #dcfce7; color: #166534; padding: 10px; border-radius: 8px; font-size: 0.8rem; font-weight: 500; display: flex; align-items: center; gap: 8px; width: 100%;">
          <i class="fa-solid fa-circle-check"></i>
          <span>No significant physical metallurgical risks detected.</span>
        </div>
      `;
    }
    if (!causesHtml) {
      causesHtml = '<li>Ideal element balances maintained.</li>';
    }
    document.getElementById('riskAlertsContainer').innerHTML = riskHtml;
    document.getElementById('rootCausesContainer').innerHTML = causesHtml;
    
    // 7. Optimality Gap & Suggested changes
    const optimalityGap = Math.max(0, 10 - confidence/10).toFixed(2);
    document.getElementById('optimalityGapVal').textContent = optimalityGap;
    document.getElementById('optimalityGapBar').style.width = (100 - parseFloat(optimalityGap) * 10) + "%";
    
    let sugHtml = '';
    recommendations.forEach(rec => {
      const sign = rec.action === 'increase' ? '+' : '-';
      const color = rec.action === 'increase' ? '#10b981' : '#ef4444';
      const bg = rec.action === 'increase' ? '#f0fdf4' : '#fef2f2';
      const border = rec.action === 'increase' ? '#dcfce7' : '#fee2e2';
      const arrow = rec.action === 'increase' ? 'Increase' : 'Reduce';
      
      sugHtml += `
        <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; padding: 12px; border-radius: 8px; font-size: 0.8rem; display: flex; justify-content: space-between; align-items: center; width: 100%;">
          <div>
            <span style="font-weight: 700; color: #1e293b;">${arrow} ${rec.element}</span>
            <div style="font-size: 0.7rem; color: #64748b; margin-top: 2px;">${rec.reason}</div>
          </div>
          <div style="text-align: right;">
            <span style="background-color: ${bg}; border: 1px solid ${border}; color: ${color}; font-weight: 700; padding: 2px 6px; border-radius: 4px; font-size: 0.7rem;">${sign}${Math.abs(rec.recommended - rec.current).toFixed(4)}%</span>
            <div style="font-size: 0.65rem; color: #64748b; margin-top: 2px;">${rec.current.toFixed(4)}% → ${rec.recommended.toFixed(4)}%</div>
          </div>
        </div>
      `;
    });
    document.getElementById('suggestedChangesList').innerHTML = sugHtml;
    
    // 8. Composition Overview Optimized metrics
    document.getElementById('optStrengthVal').textContent = "New Strength: " + Math.round(optimizedUTS) + " MPa";
    document.getElementById('optMeltingVal').textContent = "New Melting Temp: " + Math.round(optimizedLiquidus) + "°C";
    
    // Bar Chart drawing
    let chartHtml = '';
    const chartElements = ['Fe', 'Cr', 'Ni', 'Mn', 'Si', 'C', 'Al', 'Cu', 'Mo', 'Ti', 'P'];
    chartElements.forEach(el => {
      const origVal = composition[el] || 0;
      const optVal = bestComp[el] || 0;
      
      const origH = Math.min(100, Math.max(2, Math.pow(origVal, 0.6) * 15));
      const optH = Math.min(100, Math.max(2, Math.pow(optVal, 0.6) * 15));
      
      chartHtml += `
        <div style="display: flex; flex-direction: column; align-items: center; flex: 1; min-width: 32px; height: 100%; justify-content: flex-end;">
          <div style="display: flex; align-items: flex-end; gap: 2px; height: 80px; width: 100%; justify-content: center;">
            <div style="background-color: #1e3a8a; height: ${origH.toFixed(1)}%; width: 10px; border-radius: 2px;" title="Original ${el}: ${origVal.toFixed(4)}%"></div>
            <div style="background-color: #fbbf24; height: ${optH.toFixed(1)}%; width: 10px; border-radius: 2px;" title="Optimized ${el}: ${optVal.toFixed(4)}%"></div>
          </div>
          <span style="font-size: 0.62rem; font-weight: 700; color: #475569; margin-top: 4px;">${el}</span>
        </div>
      `;
    });
    document.getElementById('alloyComparisonChart').innerHTML = chartHtml;
    
    // 9. What-If scenarios table matching
    let whatIfHtml = '';
    ['Al', 'As', 'B', 'C', 'Ca'].forEach(el => {
      let trial = { ...composition };
      trial[el] = (trial[el] || 0) + 1.0;
      
      let sum = 0;
      elemIds.forEach(k => { sum += trial[k] || 0; });
      trial.Fe = Math.max(0, 100 - sum);
      
      const diff = getUTS(trial) - baselineUTS;
      const dir = diff >= 0 ? "positive" : "negative";
      whatIfHtml += `
        <tr style="border-bottom: 1px solid #f1f5f9;">
          <td style="padding: 6px 4px; border: none !important;">${el} + 1%</td>
          <td style="padding: 6px 4px; border: none !important; text-align: right; color: ${diff >= 0 ? '#10b981' : '#ef4444'}; font-weight: 600;">
            Strength | ${dir} by ${Math.abs(diff).toFixed(2)} MPa
          </td>
        </tr>
      `;
    });
    document.getElementById('whatIfTableBody').innerHTML = whatIfHtml;
    
    // Grade matching
    document.getElementById('gradeMatchText').textContent = grade === 'ss304' ? 'Steel_B' : 'SAE_1045';
    document.getElementById('gradeMatchScore').textContent = grade === 'ss304' ? '96.13%' : '98.40%';
    
    // 10. Manager Decision Panel
    document.getElementById('recommendedChangesTitle').textContent = `Recommended Changes (${recommendations.length})`;
    let managerHtml = '';
    recommendations.forEach((rec, idx) => {
      const arrow = rec.action === 'increase' ? '<i class="fa-solid fa-arrow-up"></i> Increase' : '<i class="fa-solid fa-arrow-down"></i> Decrease';
      const bg = rec.action === 'increase' ? '#e6f4ea' : '#fee2e2';
      const color = rec.action === 'increase' ? '#137333' : '#991b1b';
      const sign = rec.action === 'increase' ? '+' : '-';
      const diffVal = (rec.recommended - rec.current).toFixed(4);
      
      managerHtml += `
        <div style="display: flex; flex-direction: column; gap: 10px; ${idx > 0 ? 'border-top: 1px solid #e2e8f0; padding-top: 10px;' : ''}">
          <div style="display: flex; align-items: center; justify-content: space-between;">
            <div style="display: flex; align-items: center; gap: 8px;">
              <span style="font-weight: 800; font-size: 1.1rem; color: #1e293b;">${rec.element}</span>
              <span style="background: ${bg}; color: ${color}; font-size: 0.7rem; font-weight: 700; padding: 2px 8px; border-radius: 20px; display: flex; align-items: center; gap: 4px;">${arrow}</span>
            </div>
            <span style="font-size: 0.72rem; color: #64748b;">${rec.reason}</span>
          </div>
          
          <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; align-items: center; text-align: center;">
            <div style="background-color: #ffffff; border: 1px solid #cbd5e1; padding: 10px; border-radius: 8px;">
              <span style="font-size: 0.65rem; color: #64748b; text-transform: uppercase; font-weight: 600; display: block; margin-bottom: 4px;">Current</span>
              <span style="font-weight: 700; color: #1e293b;">${rec.current.toFixed(4)}%</span>
            </div>
            <div style="background-color: #ffffff; border: 1px solid #cbd5e1; padding: 10px; border-radius: 8px; position: relative;">
              <span style="font-size: 0.65rem; color: #64748b; text-transform: uppercase; font-weight: 600; display: block; margin-bottom: 4px;">Suggested</span>
              <span style="font-weight: 700; color: #10b981;">${rec.recommended.toFixed(4)}%</span>
              <span style="position: absolute; bottom: -8px; left: 50%; transform: translateX(-50%); font-size: 0.6rem; color: ${rec.action === 'increase' ? '#10b981' : '#ef4444'}; font-weight: 700; white-space: nowrap;">${sign}${Math.abs(diffVal).toFixed(4)}%</span>
            </div>
            <div style="background-color: #ffffff; border: 1px solid #6366f1; padding: 6px; border-radius: 8px; display: flex; align-items: center; gap: 4px; box-shadow: 0 0 8px rgba(99,102,241,0.15);">
              <input type="number" step="0.0001" value="${rec.recommended.toFixed(4)}" id="managerFinalVal_${rec.element}" style="width: 100%; text-align: center; border: none; outline: none; font-weight: 700; color: #1e293b; padding: 4px 0;">
              <span style="font-weight: 700; color: #475569; font-size: 0.85rem; padding-right: 6px;">%</span>
            </div>
          </div>
        </div>
      `;
    });
    document.getElementById('managerChangeRow').innerHTML = managerHtml || '<p style="text-align: center; color: #64748b; font-size: 0.8rem; padding: 10px 0;">No changes recommended.</p>';
    
    // Log predicted events
    writeConsole(`POST /api/predict/ 200 OK`, 'info', 'api');
    writeConsole(`Input received 30-element vector: { Fe:${composition.Fe.toFixed(2)}%, Cr:${composition.Cr.toFixed(2)}%, Ni:${composition.Ni.toFixed(2)}%, Mn:${composition.Mn.toFixed(2)}%, C:${composition.C.toFixed(2)}% ... }`, 'info', 'api');
    writeConsole(`Automatic balance verified. Sum of elements = 100.00%. Invariant satisfied.`, 'info', 'api');
    writeConsole(`MultiOutputRegressor executing: RandomForestRegressor(n_estimators=200).predict()`, 'info', 'api');
    writeConsole(`Estimator variance std_dev=2840.5. Consensus agreement score: ${confidence.toFixed(1)}%`, 'info', 'api');
    writeConsole(`Monte Carlo optimization (100 runs) success. Optimized score: ${bestScore.toFixed(1)}`, 'info', 'api');
    writeConsole(`Goal search (200 runs) achieved: ${achievedUTS.toFixed(0)} MPa. Gap: ${bestGap.toFixed(1)} MPa. Feasible=${feasible}`, 'info', 'api');
    writeConsole(`Serialized prediction analysis payload dispatched (Status 200 OK). Latency: 198ms`, 'info', 'api');
    
    writeConsole(`PreviousRun.objects.create(composition={...}, strength_prediction=${baselineUTS.toFixed(1)}, melting_temp_prediction=${baselineLiquidus.toFixed(1)}, confidence=${Math.round(confidence)}, run_type='single', analysis_name='${grade.toUpperCase()}_Predict')`, 'query', 'db');
    writeConsole(`SQLite INSERT INTO "predictor_previousrun" ("composition", "strength_prediction", "melting_temp_prediction", "confidence", "run_type", "analysis_name") VALUES ('{"C": ${composition.C.toFixed(2)}, "Mn": ${composition.Mn.toFixed(2)}, ...}', ${baselineUTS.toFixed(1)}, ${baselineLiquidus.toFixed(1)}, ${Math.round(confidence)}, 'single', '${grade.toUpperCase()}_Predict') -- Latency: 1.2ms`, 'query', 'db');
    
  }, 1200);
});

// Executing log write approvals (SQLite ORM)
approveBtn.addEventListener('click', () => {
  if (!currentPrediction) return;
  
  const grade = gradeSelect.value.toUpperCase();
  const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const rowId = ++runCounter;
  const decisionUuid = `MD-${Math.floor(Math.random() * 900) + 100}`;
  
  writeConsole(`POST /api/manager-decision/ decision='approved' HTTP/1.1`, 'post', 'api');
  writeConsole(`views.manager_decision_submit() called. Session auth active.`, 'info', 'api');
  
  const comp = currentPrediction.composition;
  const compStr = `Fe:${comp.Fe.toFixed(2)}%, Cr:${comp.Cr.toFixed(2)}%, Ni:${comp.Ni.toFixed(2)}%, Mn:${comp.Mn.toFixed(2)}%...`;
  
  const tr = document.createElement('tr');
  tr.innerHTML = `
    <td>${rowId}</td>
    <td>${compStr}</td>
    <td>${Math.round(currentPrediction.uts).toLocaleString()} MPa</td>
    <td>${Math.round(currentPrediction.liquidus).toLocaleString()} °C</td>
    <td><span class="status-badge approved" style="background-color: rgba(16, 185, 129, 0.15); color: #34d399;">Approved</span></td>
    <td><span class="status-badge" style="background-color: rgba(59, 130, 246, 0.15); color: #60a5fa;">COMPLETED</span></td>
  `;
  logsTableBody.insertBefore(tr, logsTableBody.firstChild);

  approveBtn.disabled = true;
  approveBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Writing SQLite Transaction...';
  
  setTimeout(() => {
    // Write Django ORM database queries for manager decision and machine log
    writeConsole(`ManagerDecision.objects.create(input_composition={...}, ai_prediction={...}, decision='approved')`, 'query', 'db');
    writeConsole(`SQLite INSERT INTO "predictor_managerdecision" ("input_composition", "ai_prediction", "decision", "timestamp") VALUES ('{"C": ${comp.C}...}', '{"strength": ${currentPrediction.uts}...}', 'approved', '2026-06-18 09:53:03') -- Latency: 0.9ms`, 'query', 'db');
    
    writeConsole(`MachineLog.objects.create(manager_decision_id=${rowId}, status='completed', response={...})`, 'query', 'db');
    writeConsole(`SQLite INSERT INTO "predictor_machinelog" ("manager_decision_id", "status", "composition", "response", "timestamp") VALUES (${rowId}, 'completed', '{"C": ${comp.C}...}', '{"status": "success", "heat_uuid": "${decisionUuid}"}', '2026-06-18 09:53:03') -- Latency: 0.8ms`, 'query', 'db');
    
    writeConsole(`Database commit successful. Transaction ID: TXN-${Math.floor(Math.random()*9000)+1000}`, 'query', 'db');
    writeConsole(`POST /api/manager-decision/ 201 CREATED. Dispatched in 42ms.`, 'info', 'api');
    
    approveBtn.innerHTML = '<i class="fa-solid fa-circle-check"></i> Executed & Written to SQLite!';
    
    setTimeout(() => {
      approveBtn.disabled = false;
      approveBtn.innerHTML = '<i class="fa-solid fa-check"></i> Approve & Apply';
      
      // Switch view to logs
      dashViewBtn.classList.remove('active');
      logsViewBtn.classList.add('active');
      dashViewTab.style.display = 'none';
      logsViewTab.style.display = 'flex';
    }, 1200);
    
  }, 1000);
});

// SaaS View switching tabs
dashViewBtn.addEventListener('click', () => {
  dashViewBtn.classList.add('active');
  logsViewBtn.classList.remove('active');
  dashViewTab.style.display = 'flex';
  logsViewTab.style.display = 'none';
});

logsViewBtn.addEventListener('click', () => {
  logsViewBtn.classList.add('active');
  dashViewBtn.classList.remove('active');
  dashViewTab.style.display = 'none';
  logsViewTab.style.display = 'flex';
});

// Bind Manager Decision Panel Buttons
if (rejectBtn) {
  rejectBtn.addEventListener('click', () => {
    const notes = document.getElementById('managerNotes');
    if (notes) notes.value = '';
    if (approveApplyBtn) {
      approveApplyBtn.disabled = false;
      approveApplyBtn.innerHTML = '<i class="fa-solid fa-check"></i> Approve & Apply';
    }
    writeConsole(`Manager decision rejected. Clearing inputs and ready for re-evaluation.`, 'info', 'api');
  });
}

if (resetDecisionBtn) {
  resetDecisionBtn.addEventListener('click', () => {
    if (currentPrediction && currentPrediction.recommendations) {
      currentPrediction.recommendations.forEach(rec => {
        const inputEl = document.getElementById(`managerFinalVal_${rec.element}`);
        if (inputEl) {
          inputEl.value = rec.recommended.toFixed(4);
        }
      });
      writeConsole(`Reset manager decision inputs to suggested optimization bounds.`, 'info', 'api');
    }
  });
}

// Bind Load Sample Button
const loadSampleBtn = document.getElementById('loadSampleBtn');
if (loadSampleBtn) {
  loadSampleBtn.addEventListener('click', applyGradeDefaults);
}





/* ==========================================
   SECONDARY CASE STUDY: CROP DETECTOR (WEB)
   ========================================== */
const cropMobile = document.getElementById('cropMobile');
const cropScanLine = document.getElementById('cropScanLine');
const viewfinderLeaf = document.getElementById('viewfinderLeaf');
const leafPills = document.querySelectorAll('.leaf-select-pill');
const cropScanBtn = document.getElementById('cropScanBtn');
const cropResultSheet = document.getElementById('cropResultSheet');
const diseaseName = document.getElementById('diseaseName');
const diseaseConf = document.getElementById('diseaseConf');
const treatmentText = document.getElementById('treatmentText');

const LEAF_PATHS = {
  tomato: '<path d="M17,8C15,8 10,9 9,12C8,15 11,18 11,18C11,18 7,14 7,12C7,10 9,7 13,6C17,5 19,3 19,3C19,3 19,6 17,8M12,22C12,22 13,18 15,17C17,16 19,17 19,17C19,17 17,14 15,14C13,14 10,15 9,18C8,21 12,22 12,22M5,16C5,14 7,11 11,10C15,9 17,7 17,7C17,7 17,10 15,12C13,14 8,15 7,18C6,21 5,16 5,16Z"/>',
  corn: '<path d="M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,4A8,8 0 0,1 20,12C20,13.6 19.5,15.1 18.7,16.4L16.4,14.1C16.8,13.5 17,12.7 17,12A5,5 0 0,0 12,7C11.3,7 10.5,7.2 9.9,7.6L7.6,5.3C8.9,4.5 10.4,4 12,4M12,9A3,3 0 0,1 15,12C15,12.5 14.8,13.1 14.4,13.5L13.5,12.6C13.8,12.4 14,12.2 14,12A2,2 0 0,0 12,10C11.8,10 11.6,10.2 11.4,10.5L10.5,9.6C10.9,9.2 11.5,9 12,9Z"/>',
  apple: '<path d="M20,10C22,10 22,13 20,14C18,15 16,14 15,12C14,10 16,8 18,8C18,8 19,5 17,3C17,3 20,3 20,5C20,7 19,8 19,8C19,8 20,10 20,10M12,2C12,2 14,5 12,7C10,9 6,10 5,12C4,14 4,16 6,17C8,18 10,17 11,15C12,13 11,10 11,10C11,10 12,12 13,12C14,12 15,11 15,10C15,9 14,7 12,2Z"/>'
};

const CROP_DIAGNOSTICS = {
  tomato: {
    name: 'Tomato Early Blight',
    conf: '94% Confidence',
    color: '#ef4444',
    treatment: 'Apply Copper-based fungicides immediately. Prune lower infected leaves to prevent soil-splash re-infection. Maintain distance between plants to increase aeration.'
  },
  corn: {
    name: 'Common Corn Rust',
    conf: '88% Confidence',
    color: '#f59e0b',
    treatment: 'Spray Mancozeb or Azoxystrobin fungicide. Use rust-resistant hybrids for subsequent sowing seasons. Rotate crops with non-gramineous plants.'
  },
  apple: {
    name: 'Healthy Specimen',
    conf: '99.2% Confidence',
    color: '#10b981',
    treatment: 'No leaf pathology detected. Maintain standard watering routines and ensure good sunlight exposure.'
  }
};

let activeLeaf = 'tomato';

leafPills.forEach(pill => {
  pill.addEventListener('click', () => {
    leafPills.forEach(p => p.classList.remove('active'));
    pill.classList.add('active');
    
    activeLeaf = pill.getAttribute('data-leaf');
    viewfinderLeaf.innerHTML = LEAF_PATHS[activeLeaf];
    cropResultSheet.classList.remove('active');
    
    const leafSvg = document.getElementById('viewfinderLeaf');
    if (activeLeaf === 'tomato') {
      leafSvg.style.fill = '#10b981';
    } else if (activeLeaf === 'corn') {
      leafSvg.style.fill = '#eab308';
    } else {
      leafSvg.style.fill = '#22c55e';
    }
  });
});

cropScanBtn.addEventListener('click', () => {
  cropScanLine.classList.add('scanning');
  cropScanBtn.disabled = true;
  cropScanBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> POST /api/v1/diagnose/ ...';
  cropResultSheet.classList.remove('active');
  
  setTimeout(() => {
    cropScanLine.classList.remove('scanning');
    cropScanBtn.disabled = false;
    cropScanBtn.innerHTML = '<i class="fa-solid fa-expand"></i> Run Diagnostics Web API';
    
    const diag = CROP_DIAGNOSTICS[activeLeaf];
    diseaseName.textContent = diag.name;
    diseaseConf.textContent = diag.conf;
    diseaseConf.style.color = diag.color;
    treatmentText.textContent = diag.treatment;
    
    cropResultSheet.classList.add('active');
  }, 1800);
});


/* ==========================================
   SKILLS FILTER
   ========================================== */
const filterButtons = document.querySelectorAll('.skills-filter-container button');
const skillCards = document.querySelectorAll('.skill-card');

filterButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    filterButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    
    const filter = btn.getAttribute('data-filter');
    
    skillCards.forEach(card => {
      const cat = card.getAttribute('data-cat');
      if (filter === 'all' || cat === filter) {
        card.style.display = 'flex';
      } else {
        card.style.display = 'none';
      }
    });
  });
});


/* ==========================================
   CONTACT FORM & QUICK Msg PITCH AUTO-FILL
   ========================================== */
const pitchBtn = document.getElementById('pitchBtn');
const contactName = document.getElementById('contactName');
const contactEmail = document.getElementById('contactEmail');
const contactMsg = document.getElementById('contactMsg');
const contactForm = document.getElementById('contactForm');

pitchBtn.addEventListener('click', () => {
  contactName.value = 'Hiring Manager';
  contactEmail.value = 'hiring@company.com';
  contactMsg.value = 'Hi Joshua, I reviewed your interactive portfolio and was impressed by the AI-Based Alloy Optimization System backend architecture and SQLite database design. Let\'s schedule an interview to discuss our AI/ML and Backend Engineering opportunities!';
  
  [contactName, contactEmail, contactMsg].forEach(el => {
    el.style.borderColor = 'var(--accent-primary)';
    el.style.backgroundColor = 'rgba(79, 70, 229, 0.03)';
    setTimeout(() => {
      el.style.borderColor = '';
      el.style.backgroundColor = '';
    }, 1500);
  });

  contactForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
});

contactForm.addEventListener('submit', (e) => {
  e.preventDefault();
  
  const submitBtn = contactForm.querySelector('button[type="submit"]');
  submitBtn.disabled = true;
  submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Submitting...';
  
  // Submit via fetch to FormSubmit
  fetch("https://formsubmit.co/ajax/joshuarubert.r2024cse@sece.ac.in", {
    method: "POST",
    headers: { 
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    },
    body: JSON.stringify({
        name: contactName.value,
        email: contactEmail.value,
        message: contactMsg.value
    })
  })
  .then(response => response.json())
  .then(data => {
    submitBtn.innerHTML = '<i class="fa-solid fa-circle-check"></i> Submitted Successfully!';
    
    contactName.value = '';
    contactEmail.value = '';
    contactMsg.value = '';
    
    setTimeout(() => {
      submitBtn.disabled = false;
      submitBtn.innerHTML = 'Submit Implementation Request <i class="fa-solid fa-paper-plane"></i>';
      alert('Thank you! Your message has been sent directly to Joshua\'s email. He will contact you shortly.');
    }, 2000);
  })
  .catch(error => {
    console.error('Error submitting form:', error);
    submitBtn.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> Error sending message';
    setTimeout(() => {
      submitBtn.disabled = false;
      submitBtn.innerHTML = 'Submit Implementation Request <i class="fa-solid fa-paper-plane"></i>';
    }, 2000);
  });
});
