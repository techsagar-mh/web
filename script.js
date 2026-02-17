// -------------------------------
// Dentist Premier League Auction
// -------------------------------
const MIN_BID_INCREMENT = 10000;
const MAX_PLAYERS = 7;
const MAX_MALE = 5;
const MAX_FEMALE = 2;

// Global Data
let players = [];
let teams = [];
let currentPlayerIndex = 0;
let highestBid = 50000;
let highestBidder = null;
let soldCount = 0;
let basePrice = 50000;

// -------------------------------
// Initialization
// -------------------------------
function initializeAuction() {
    players = [];
    teams = [];
    soldCount = 0;
    currentPlayerIndex = 0;

    // Create 56 players (28 Male, 28 Female)
let playerNames = [
"Sagar", "Akash", "Ajay", "Shubham", "Rohit", "Virat", "Rahul", "Amit", "Karan", "Vikas", "Arjun", "Manish", "Deepak", "Nikhil", "Sandeep", "Harsh", "Yash", "Ankit", "Vishal", "Pratik", "Siddharth", "Abhishek", "Suraj", "Aditya", "Gaurav", "Mayur", "Pankaj", "Sameer", "Varun", "Nitin", "Tejas", "Rakesh", "Kunal", "Tanmay", "Omkar", "Swapnil", "Ashish", "Pranav", "Shreyas", "Rituraj",
"Aarohi", "Ananya", "Sneha", "Priya", "Riya", "Neha", "Pooja", "Kavya", "Ishita", "Shruti", "Tanvi", "Sakshi", "Meera", "Simran", "Divya", "Nandini"


];

    for (let i = 0; i < 56; i++) {
    players.push({
        id: i + 1,
        name: playerNames[i % playerNames.length],  // rotates names
        gender: i < 40 ? "Male" : "Female",
        basePrice: 50000,
        status: "Available",
        soldTo: null,
        soldPrice: 0
        });
    }

let roles = [
    
    { role: "Batsman", type: "Right Handed Batsman" },
    { role: "Batsman", type: "Left Handed Batsman" },

    { role: "Bowler", type: "Right Arm Fast Bowler" },
    { role: "Bowler", type: "Left Arm Fast Bowler" },
    { role: "Bowler", type: "Right Arm Leg Spin Bowler" },
    { role: "Bowler", type: "Left Arm Off Spin Bowler" },

    { role: "All Rounder", type: "Left Handed Batsman • Left Arm Leg Spin Bowler" },
    { role: "All Rounder", type: "Right Handed Batsman • Right Arm Fast Bowler" },
    { role: "All Rounder", type: "Right Handed Batsman • Right Arm Off Spin Bowler" },
    { role: "All Rounder", type: "Left Handed Batsman • Right Arm Medium Fast Bowler" }
];
// Role generator arrays
const batsmanTypes = [
    "Right Handed Batsman",
    "Left Handed Batsman"
];

const bowlerTypes = [
    "Right Arm Fast Bowler",
    "Left Arm Fast Bowler",
    "Right Arm Leg Spin Bowler",
    "Left Arm Off Spin Bowler"
];

const allRounderTypes = [
    "Left Handed Batsman • Left Arm Leg Spin Bowler",
    "Right Handed Batsman • Right Arm Fast Bowler",
    "Left Handed Batsman • Right Arm Off Spin Bowler",
    "Right Handed Batsman • Left Arm Fast Bowler"
];

// Function to randomly assign role
function generateRole(index) {
    if (index % 3 === 0) {
        return {
            category: "Batsman",
            type: batsmanTypes[Math.floor(Math.random() * batsmanTypes.length)]
        };
    } 
    else if (index % 3 === 1) {
        return {
            category: "Bowler",
            type: bowlerTypes[Math.floor(Math.random() * bowlerTypes.length)]
        };
    } 
    else {
        return {
            category: "All Rounder",
            type: allRounderTypes[Math.floor(Math.random() * allRounderTypes.length)]
        };
    }
}


for (let i = 0; i < 56; i++) {

    let roleData = roles[i % roles.length];

    players.push({
        id: i + 1,
        name: playerNames[i],
        gender: i < 40 ? "Male" : "Female",
        role: roleData.role,
        type: roleData.type,
        basePrice: 50000,
        status: "Available",
        soldTo: null,
        soldPrice: 0
    });
}


    // Create 6 Teams
    for (let i = 1; i <= 8; i++) {
        teams.push({
            name: "Team " + i,
            budget: 1000000,
            players: []
            
        });
    }

    populateTeamSelect();
    renderTeams();
    renderPlayers();
    loadCurrentPlayer();
    updateStats();
    log("Auction Initialized Successfully");
}

// -------------------------------
// Tab Switching
// -------------------------------
function switchTab(tabId) {
    document.querySelectorAll(".tab-content").forEach(tab => {
        tab.classList.remove("active");
    });

    document.querySelectorAll(".tab-btn").forEach(btn => {
        btn.classList.remove("active");
    });

    document.getElementById(tabId).classList.add("active");
    event.target.classList.add("active");
}

// -------------------------------
// Load Current Player
// -------------------------------
function loadCurrentPlayer() {
    if (currentPlayerIndex >= players.length) {
        alert("Auction Completed!");
        return;
    }

    let player = players[currentPlayerIndex];
    document.getElementById("playerRole").innerText = player.role;
    document.getElementById("playerType").innerText = player.type;

    document.getElementById("playerName").innerText = player.name;
    document.getElementById("playerGender").innerText = player.gender;
    document.getElementById("basePrice").innerText = player.basePrice.toLocaleString();
    document.getElementById("playerStatus").innerText = player.status;

    highestBid = player.basePrice;
    highestBidder = null;

    document.getElementById("highestBid").innerText = highestBid.toLocaleString();
    document.getElementById("highestBidder").innerText = "-";
    document.getElementById("bidList").innerHTML = `<p class="empty-msg">No bids yet</p>`;
}

// -------------------------------
// Place Bid
// -------------------------------
function placeBid() {
    let teamName = document.getElementById("teamSelect").value;
    let bidAmount = parseInt(document.getElementById("bidAmount").value);

    if (!teamName || !bidAmount) {
        alert("Select team and enter valid bid!");
        return;
    }

    let team = teams.find(t => t.name === teamName);

    if (bidAmount <= highestBid) {
        alert("Bid must be higher than current highest bid!");
        return;
    }

if ((bidAmount - highestBid) < MIN_BID_INCREMENT) {
    alert("Minimum increment is ₹10,000");
    return;
}

if (bidAmount > team.remainingBudget) {
    alert("Insufficient budget!");
    return;
}

if (team.players.length >= MAX_PLAYERS) {
    alert("Team already has 7 players!");
    return;
}

let player = players[currentPlayerIndex];

if (player.gender === "Male" && team.maleCount >= MAX_MALE) {
    alert("Team already has 5 male players!");
    return;
}

if (player.gender === "Female" && team.femaleCount >= MAX_FEMALE) {
    alert("Team already has 2 female players!");
    return;
}


    highestBid = bidAmount;
    highestBidder = teamName;

    document.getElementById("highestBid").innerText = highestBid.toLocaleString();
    document.getElementById("highestBidder").innerText = teamName;

    let bidList = document.getElementById("bidList");
    bidList.innerHTML += `<p>${teamName} bid ₹${bidAmount.toLocaleString()}</p>`;

    log(`${teamName} placed bid ₹${bidAmount}`);
}

function renderMultiBidInputs() {
    let container = document.getElementById("multiBidContainer");
    container.innerHTML = "";

    teams.forEach(team => {
        container.innerHTML += `
            <div style="margin-bottom:8px;">
                <label><strong>${team.name}</strong></label>
                <input 
                    type="number"
                    id="bid_${team.name}"
                    placeholder="Enter bid"
                    class="input-field"
                    min="50000"
                    step="10000"
                >
            </div>
        `;
    });
}


// -------------------------------
// End Auction
// -------------------------------
function endAuction() {
    let player = players[currentPlayerIndex];

    if (!highestBidder) {
        alert("Player Unsold!");
        currentPlayerIndex++;
        loadCurrentPlayer();
        return;
    }

    let team = teams.find(t => t.name === highestBidder);

team.remainingBudget -= highestBid;
team.players.push(player);

if (player.gender === "Male") team.maleCount++;
else team.femaleCount++;


    player.status = "Sold";
    player.soldTo = highestBidder;
    player.soldPrice = highestBid;

    soldCount++;
    updateStats();
    renderTeams();
    renderPlayers();

    log(`${player.name} sold to ${highestBidder} for ₹${highestBid}`);

    currentPlayerIndex++;
    loadCurrentPlayer();
    
}

// -------------------------------
// Update Stats
// -------------------------------
function updateStats() {
    document.getElementById("soldCount").innerText = soldCount;
    document.getElementById("remainingCount").innerText = players.length - soldCount;
}

// -------------------------------
// Populate Team Dropdown
// -------------------------------
function populateTeamSelect() {
    let select = document.getElementById("teamSelect");
    select.innerHTML = `<option value="">Select Team</option>`;

    teams.forEach(team => {
        select.innerHTML += `<option value="${team.name}">${team.name}</option>`;
    });
}

// -------------------------------
// Render Teams
// -------------------------------
function renderTeams() {
    let grid = document.getElementById("teamsGrid");
    grid.innerHTML = "";

    teams.forEach(team => {

        let playerList = "";

        if (team.players.length === 0) {
            playerList = "<p style='opacity:0.7;'>No players yet</p>";
        } else {
            playerList = "<ul style='margin-top:8px; padding-left:15px; list-style:none;'>";

            team.players.forEach(p => {

                // If stored as full object (recommended)
                if (typeof p === "object") {
                    playerList += `
                        <li style="margin-bottom:5px;">
                            🏷 <strong>${p.name}</strong> 
                            (${p.gender}) 
                            - ₹${p.soldPrice ? p.soldPrice.toLocaleString() : "N/A"}
                        </li>
                    `;
                } 
                // If stored as string (fallback)
                else {
                    playerList += `<li>🏷 ${p}</li>`;
                }

            });

            playerList += "</ul>";
        }

        grid.innerHTML += `
            <div class="team-card">
                <h3>${team.name}</h3>

                <p><strong>Total Budget:</strong> ₹${(team.totalBudget || team.budget).toLocaleString()}</p>
                <p><strong>Remaining:</strong> ₹${(team.remainingBudget || team.budget).toLocaleString()}</p>

                <p><strong>Total Players:</strong> ${team.players.length}/7</p>
                <p><strong>Male:</strong> ${team.maleCount || 0}/5</p>
                <p><strong>Female:</strong> ${team.femaleCount || 0}/2</p>

                <hr style="margin:8px 0; opacity:0.3;">

                <strong>Sold Players:</strong>
                ${playerList}

                <div style="margin-top:10px;">
                    <button class="btn btn-warning" onclick="editTeam('${team.name}')">Edit</button>
                    <button class="btn btn-danger" onclick="deleteTeam('${team.name}')">Delete</button>
                </div>
            </div>
        `;
    });
}


function addTeam() {
    let teamName = prompt("Enter new team name:");
    if (!teamName) return;

    if (teams.some(t => t.name === teamName)) {
        alert("Team already exists!");
        return;
    }

    teams.push({
        name: teamName,
        totalBudget: 10000000,
        remainingBudget: 10000000,
        players: [],
        maleCount: 0,
        femaleCount: 0
    });

    populateTeamSelect();
    renderTeams();
}

function editTeam(teamName) {
    let team = teams.find(t => t.name === teamName);
    if (!team) return;

    let newName = prompt("Enter new team name:", team.name);
    if (!newName) return;

    if (teams.some(t => t.name === newName && t !== team)) {
        alert("Team name already exists!");
        return;
    }

    team.name = newName;

    populateTeamSelect();
    renderTeams();
}

function deleteTeam(teamName) {
    let team = teams.find(t => t.name === teamName);

    if (team.players.length > 0) {
        alert("Cannot delete team with players!");
        return;
    }

    if (!confirm("Are you sure you want to delete this team?")) return;

    teams = teams.filter(t => t.name !== teamName);

    populateTeamSelect();
    renderTeams();
}


// -------------------------------
// Render Players
// -------------------------------
function renderPlayers(filter = "all") {

    let grid = document.getElementById("playersGrid");
    grid.innerHTML = "";

    players
        .filter(p => filter === "all" || p.gender.toLowerCase() === filter)
        .forEach(player => {

            let priceSection = "";

            if (player.status === "Sold") {
                priceSection = `
                    <p style="color:#ffeb3b;">
                        <strong>Sold:</strong> ₹${player.soldPrice.toLocaleString()}
                    </p>
                    <p><strong>Team:</strong> ${player.soldTo}</p>
                `;
            } else {
                priceSection = `
                    <p><strong>Base Price:</strong> ₹${player.basePrice.toLocaleString()}</p>
                `;
            }

            grid.innerHTML += `
                <div class="player-card">
                    <h4>${player.name}</h4>
                    <p><strong>Gender:</strong> ${player.gender}</p>
                    <p><strong>Role:</strong> ${player.role}</p>
                    <p style="font-size:13px; opacity:0.9;">
                        ${player.type}
                    </p>
                    ${priceSection}
                    <p><strong>Status:</strong> ${player.status}</p>
                </div>
            `;
        });
}





// -------------------------------
// Filter Players
// -------------------------------
function filterPlayers(type) {
    document.querySelectorAll(".filter-btn").forEach(btn => btn.classList.remove("active"));
    event.target.classList.add("active");
    renderPlayers(type);
}

// -------------------------------
// Admin Log
// -------------------------------
function log(message) {
    let logList = document.getElementById("logList");
    let time = new Date().toLocaleTimeString();
    logList.innerHTML += `<p>[${time}] ${message}</p>`;
}

// -------------------------------
// Reset Auction
// -------------------------------
function resetAuction() {
    if (confirm("Are you sure you want to reset?")) {
        initializeAuction();
        log("Auction Reset");
    }
}

// -------------------------------
// Export Data
// -------------------------------
function exportData() {
    let dataStr = JSON.stringify({ players, teams }, null, 2);
    let blob = new Blob([dataStr], { type: "application/json" });
    let url = URL.createObjectURL(blob);

    let a = document.createElement("a");
    a.href = url;
    a.download = "auction-data.json";
    a.click();

    log("Auction data exported");
}

// Auto Initialize
window.onload = () => {
    initializeAuction();
};
