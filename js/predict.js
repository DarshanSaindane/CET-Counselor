// predict.js
// This file has all the logic for:
// 1. Reading the form inputs
// 2. Matching colleges based on student data
// 3. Showing results on the page

// ================================
// STEP 1 — DECIDE THE CHANCE
// ================================

// This function checks if a student can get a college
// based on their percentile vs the college cutoff

function getChance(studentPercentile, collegeCutoff) {
  if (studentPercentile >= collegeCutoff) {
    return 'Safe';        // student percentile is above cutoff ✅
  } else if (studentPercentile >= collegeCutoff - 4) {
    return 'Moderate';   // within 4 percentile below cutoff 🟡
  } else if (studentPercentile >= collegeCutoff - 9) {
    return 'Reach';      // within 9 percentile below cutoff 🔴
  } else {
    return null;         // too far below cutoff — don't show
  }
}

// ================================
// STEP 2 — STORE ALL RESULTS
// ================================

// This array will hold the filtered results
let allResults = [];

// ================================
// STEP 3 — MAIN PREDICT FUNCTION
// ================================

// This runs when student clicks "Predict Colleges"
async function predict() {

  // --- Read all form values ---
  const stream      = document.getElementById('stream').value;
  const percentile  = parseFloat(document.getElementById('percentile').value);
  const category    = document.getElementById('category').value;
  const district    = document.getElementById('district').value;
  const branch      = document.getElementById('branch').value;
  const collegeType = document.getElementById('collegeType').value;

  // --- Basic validation ---
  if (!stream) {
    alert('Please select a stream (Engineering or Pharmacy)');
    return;
  }

  if (isNaN(percentile) || percentile < 0 || percentile > 100) {
    alert('Please enter a valid percentile between 0 and 100');
    return;
  }

  // --- Make sure college data is loaded ---
  if (collegeData.length === 0) {
    await loadCollegeData();
  }

  // --- Reset results ---
  allResults = [];

  // --- Loop through every college and check if student qualifies ---
  collegeData.forEach(function(college) {

    // Filter by stream
    if (college.stream !== stream) return;

    // Filter by district
    if (district !== 'all' && college.district !== district) return;

    // Filter by branch
    if (branch !== 'all' && college.branch !== branch) return;

    // Filter by college type
    if (collegeType !== 'all' && college.type !== collegeType) return;

    // Get the cutoff for student's category
    // If category not found, use OPEN cutoff as backup
    const cutoff = college.cutoff[category] ?? college.cutoff['OPEN'];

    // Check the chance
    const chance = getChance(percentile, cutoff);

    // If chance is not null, add this college to results
    if (chance !== null) {
      allResults.push({
        ...college,   // copy all college details
        cutoff,       // add the cutoff we used
        chance        // add the chance result
      });
    }

  });

  // --- Sort results: Safe first, then Moderate, then Reach ---
  const order = { Safe: 0, Moderate: 1, Reach: 2 };
  allResults.sort(function(a, b) {
    return order[a.chance] - order[b.chance];
  });

  // --- Show the results section ---
  document.getElementById('resultsSection').style.display = 'block';

  // --- Update summary bar ---
  const safeCount     = allResults.filter(r => r.chance === 'Safe').length;
  const modCount      = allResults.filter(r => r.chance === 'Moderate').length;
  const reachCount    = allResults.filter(r => r.chance === 'Reach').length;

  document.getElementById('summaryText').textContent =
    `Percentile ${percentile} · ${category} · ${district === 'all' ? 'All Maharashtra' : district}`;

  document.getElementById('countSafe').textContent     = `✅ ${safeCount} Safe`;
  document.getElementById('countModerate').textContent = `🟡 ${modCount} Moderate`;
  document.getElementById('countReach').textContent    = `🔴 ${reachCount} Reach`;

  // --- Render the college cards ---
  renderCards(allResults);

  // --- Scroll down to results ---
  document.getElementById('resultsSection').scrollIntoView({ behavior: 'smooth' });
}

// ================================
// STEP 4 — RENDER COLLEGE CARDS
// ================================

function renderCards(list) {
  const container = document.getElementById('collegeList');
  const noResults = document.getElementById('noResults');

  // Clear old results
  container.innerHTML = '';

  // If no colleges found
  if (list.length === 0) {
    noResults.style.display = 'block';
    return;
  }

  noResults.style.display = 'none';

  // Loop through results and create a card for each college
  list.forEach(function(college) {

    // Decide tag style based on chance
    let chanceTag = '';
    if (college.chance === 'Safe') {
      chanceTag = '<span class="tag-safe">✅ Safe</span>';
    } else if (college.chance === 'Moderate') {
      chanceTag = '<span class="tag-moderate">🟡 Moderate</span>';
    } else {
      chanceTag = '<span class="tag-reach">🔴 Reach</span>';
    }

    // Build the card HTML
 const card = `
      <div class="college-card">
        <div class="card-left">
          <div class="card-tags">
            ${chanceTag}
            <span class="card-tag">${college.type}</span>
            <span class="card-tag">NAAC ${college.naac}</span>
          </div>
          <div class="card-name">${college.name}</div>
          <div class="card-meta">
            📍 ${college.district} &nbsp;·&nbsp; 🎓 ${college.branch}
          </div>
          <div class="card-meta" style="margin-top:4px;font-size:13px;">
            ${college.affiliation}
          </div>
          <button
            id="cmp-${college.id}"
            class="compare-btn"
            onclick="toggleCompare(${college.id})">
            + Compare
          </button>
        </div>
        <div class="card-right">
          <div class="card-cutoff-label">Cutoff</div>
          <div class="card-cutoff">${college.cutoff.toFixed(1)}</div>
          <div class="card-fee">₹${(college.fee / 1000).toFixed(0)}k / year</div>
        </div>
      </div>
    `;

    container.innerHTML += card;
  });
}

// ================================
// STEP 5 — FILTER TABS
// ================================

function filterResults(filter, clickedButton) {

  // Update active tab style
  document.querySelectorAll('.filter-tabs button').forEach(function(btn) {
    btn.classList.remove('tab-active');
  });
  clickedButton.classList.add('tab-active');

  // Filter the results
  if (filter === 'all') {
    renderCards(allResults);
  } else {
    const filtered = allResults.filter(r => r.chance === filter);
    renderCards(filtered);
  }
}

// ================================
// STEP 6 — RESET FORM
// ================================

function resetForm() {
  document.getElementById('stream').value      = '';
  document.getElementById('percentile').value  = '';
  document.getElementById('category').value    = 'OPEN';
  document.getElementById('district').value    = 'all';
  document.getElementById('branch').value      = 'all';
  document.getElementById('collegeType').value = 'all';

  // Hide results
  document.getElementById('resultsSection').style.display = 'none';

  // Clear results array
  allResults = [];
}

// ================================
// COMPARE FEATURE
// ================================

// Stores colleges selected for comparison
let compareList = [];

// Add or remove a college from compare list
function toggleCompare(collegeId) {

  // Find the college in results
  const college = allResults.find(c => c.id === collegeId);

  // Check if already in compare list
  const index = compareList.findIndex(c => c.id === collegeId);

  if (index === -1) {
    // Not in list — add it
    if (compareList.length >= 4) {
      alert('You can compare maximum 4 colleges at a time');
      return;
    }
    compareList.push(college);
  } else {
    // Already in list — remove it
    compareList.splice(index, 1);
  }

  // Update the UI
  updateCompareBar();
  updateCompareButtons();
}

// Update the compare bar at bottom
function updateCompareBar() {
  const bar = document.getElementById('compareBar');
  document.getElementById('compareCount').textContent = compareList.length;

  if (compareList.length >= 2) {
    bar.style.display = 'flex';
  } else {
    bar.style.display = 'none';
  }
}

// Update button text on cards
function updateCompareButtons() {
  allResults.forEach(function(college) {
    const btn = document.getElementById('cmp-' + college.id);
    if (!btn) return;

    const isSelected = compareList.some(c => c.id === college.id);
    if (isSelected) {
      btn.textContent = '✓ Added';
      btn.classList.add('compare-btn-active');
    } else {
      btn.textContent = '+ Compare';
      btn.classList.remove('compare-btn-active');
    }
  });
}

// Clear all compare selections
function clearCompare() {
  compareList = [];
  updateCompareBar();
  updateCompareButtons();
}

// Show compare modal
function goToCompare() {
  const content = document.getElementById('compareContent');

  // Table rows to compare
  const rows = [
    { label: 'Branch',      key: 'branch' },
    { label: 'District',    key: 'district' },
    { label: 'Type',        key: 'type' },
    { label: 'Cutoff',      key: 'cutoff',  format: v => v.toFixed(1) },
    { label: 'Fees / Year', key: 'fee',     format: v => '₹' + (v/1000).toFixed(0) + 'k' },
    { label: 'NAAC Grade',  key: 'naac' },
    { label: 'Affiliated',  key: 'affiliation' },
    { label: 'Chance',      key: 'chance' },
  ];

  // Build table HTML
  let html = '<div style="overflow-x:auto"><table class="compare-table">';

  // Header row — college names
  html += '<thead><tr>';
  html += '<th>Criteria</th>';
  compareList.forEach(function(college) {
    html += '<th>' + college.name + '</th>';
  });
  html += '</tr></thead>';

  // Data rows
  html += '<tbody>';
  rows.forEach(function(row) {
    html += '<tr>';
    html += '<td class="compare-criteria">' + row.label + '</td>';

    compareList.forEach(function(college) {
      const value = row.format ? row.format(college[row.key]) : college[row.key];

      // Color the Chance cell
      let style = '';
      if (row.key === 'chance') {
        if (value === 'Safe')     style = 'color:#4ade80;font-weight:700;';
        if (value === 'Moderate') style = 'color:#fbbf24;font-weight:700;';
        if (value === 'Reach')    style = 'color:#f87171;font-weight:700;';
      }

      html += '<td style="' + style + '">' + value + '</td>';
    });

    html += '</tr>';
  });

  html += '</tbody></table></div>';
  content.innerHTML = html;

  // Show modal
  document.getElementById('compareModal').style.display = 'flex';
}

// Close modal
function closeCompare() {
  document.getElementById('compareModal').style.display = 'none';
}