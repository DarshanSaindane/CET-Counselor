// data.js
// This file loads all college data from colleges.json
// and stores it in a variable called "collegeData"

let collegeData = []; // empty array to start

// This function fetches the JSON file and stores the data
async function loadCollegeData() {
  try {
    const response = await fetch('data/colleges.json');
    collegeData = await response.json();
    console.log('✅ College data loaded:', collegeData.length, 'colleges found');
  } catch (error) {
    console.error('❌ Error loading college data:', error);
  }
}

// Load the data as soon as the page opens
loadCollegeData();