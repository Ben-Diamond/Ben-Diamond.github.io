// arrow functions do not alter "this" btw
const IMAGES = "https://raw.githubusercontent.com/Ben-Diamond/Ben-Diamond.github.io/master/images";
const LOCAL = false;
const API = LOCAL ? "http://localhost:5000/api" : "https://clashroyaleapi.eu.pythonanywhere.com/api";

if (LOCAL) {
    document.querySelector("#banner").innerHTML =  "(local) " + document.querySelector("#banner").innerHTML;
}

var tag = "NONE";
var drop_name = "";
var boxOpenInfo = {};
var rewardPositions = {};
var clickedDropYet = false;
const drops = [
    ["magic_lucky_drop_1","magic_lucky_drop_2","magic_lucky_drop_3","magic_lucky_drop_4","magic_lucky_drop_5"],
    ["standard_lucky_drop_1"],
];
const dropPnames = {
    "magic_lucky_drop_1":    "Magic Lucky Chest (1 Star)",
    "magic_lucky_drop_2":    "Magic Lucky Chest (2 Stars)",
    "magic_lucky_drop_3":    "Magic Lucky Chest (3 Stars)",
    "magic_lucky_drop_4":    "Magic Lucky Chest (4 Stars)",
    "magic_lucky_drop_5":    "Magic Lucky Chest (5 Stars)",
    "standard_lucky_drop_1": "Standard Lucky Chest (1 Star)",
}
const dropColours = {
    "magic_lucky_drop_1": "#07295C",
    "magic_lucky_drop_2": "#CD7B17",
    "magic_lucky_drop_3": "#501F78",
    "magic_lucky_drop_4": "#F5AC7B",
    "magic_lucky_drop_5": "#FAC90E",
};
const allowed_tag_characters = new Set("0289PYLQGRJCUV");

const banner = document.querySelector("#banner");
const infoButton = document.querySelector("#info_button");
const infoBox = document.querySelector("#info_box")
const dropContainer = document.querySelector("#dropContainer");
const rewardList = document.querySelector(".rewardList");
const dropList = document.querySelector("#dropList");
const levelInput = document.querySelector(`input[name=level_input]`);

document.querySelector("input[name=tag]").value = "";
document.querySelector("input[name=number]").value = 10;
levelInput.value = 16;

const fast_open = () => document.querySelector("[name=fast_open]").classList.contains("active");

// PLAYER LOADING

function initialise_tag() {
    if (tag != "NONE") {
        console.log("player already loaded.");
        return "";
    }
    var search = document.querySelector("input[name=tag]").value;

    search = search.trim().toUpperCase().replace("#","");
    // use alert system!
    if (search.length < 3) {
        alert("tag is too short");
        return "";
    } else if (search.length > 12) {// idk max length but its probably not more than 12
        alert("tag is too long");
        return "";
    }
    for (const letter of search) {
        if (!allowed_tag_characters.has(letter)) {
            alert("invalid tag characters! only") //alert
            return "";
        }  
    }
    return search;
}

function loadPlayer(search) {
    var url = `${API}/users/tag=${search}`;
    fetch(url).then(function(response) { //don't get the body yet
        if (!response.ok) {return Promise.reject(response)}
        return response.json();
    }).then(function(data) {
        tag = data.tag;
        console.log(tag);
        console.log(data);
        document.querySelector("#tag_container").innerHTML = `
        <div id="confirm_text_container" class="flexbox">
            <div>
                <div>Currently synced to </div> <div id="player_name">${data.name}</div>
            </div>
            <div>
                Note: Does not reflect true rewards.
            </div>

        </text>
        `;
        levelInput.value = data.level;
        levelInput.disabled = true;

    }).catch(function(err) {
        // can do stuff here
        console.log(`Error ${err}`);
        err.json().then((json) => {
            alert(json.message);
        })
    });
}


function setRewardOrder(){
    var url = `${API}/rewardOrder` ;
    fetch(url).then(function(response) {
        if (!response.ok) {return Promise.reject(response)}
        return response.json();
    }).then(function(data) {
        for (var i=0; i<data.order.length; i++) {
            rewardPositions[data.order[i]] = i;
        }
    }).catch(function(err) {
        console.log(`Error ${err}`);
        err.json().then((json) => {
            alert(json.message);
        })
    });
}

setRewardOrder();

function setDrop(name) {
    console.log(drop_name, name);
    if (drop_name != name) {
        var selected_container = document.querySelector(".drop_small_container.selected")
        if (selected_container != null) {selected_container.classList.remove("selected")}
        document.querySelector(`.drop_small_container[data-drop_name=${name}]`).classList.add("selected");
        drop_name = name;
    }
    // do some style things with a "selected" class
    
    setupChest();
}


// OPENING CHESTS
function setupChest() {
    if (drop_name == "") {drop_name = "magic_lucky_drop_1"};
    if (levelInput.value == "") {levelInput.value=16};
    var url = `${API}/open/tag=${tag}&drop_name=${drop_name}&level=${levelInput.value}`;
    fetch(url).then(function(response) 
        {if (!response.ok) {return Promise.reject(response)}
        return response.json();
    }).then(function(data) {
        // if ()
        console.log(data);
        // "reward_name": fields.String, #(default='test_name')
        // "is_card": fields.Boolean,
        // "box_name": fields.String,
        // "quantity": fields.Integer,
        // "upgrade_locations": fields.List(fields.Integer),
        // "n_spins": fields.Integer,
        // "image": fields.Url(default = "https://api-assets.clashroyale.com/cards/300/jAj1Q5rclXxU9kVImGqSJxa4wEMfEhvwNQ_4jiGUuqg.png")

        boxOpenInfo = {};
        Object.assign(boxOpenInfo, data); //copies all fields from data
        boxOpenInfo.drop_name = drop_name;
        boxOpenInfo.state = "spin";
        boxOpenInfo.current_spin = 0;
        showChest(boxOpenInfo);
    }).catch(function(err) {
        console.log(`Error ${err}`);
        err.json().then((json) => {
            alert(json.message);
        })
    });
}

function showChest(boxOpenInfo) {
    var d_name = boxOpenInfo.drop_name;
    var level = d_name.slice(-1);
    var chest_name = d_name.replace("drop","chest").slice(0, -1);
    dropContainer.innerHTML = `
    <img class="chest" data-chest_name="${chest_name}" data-level="${level}" src="${IMAGES}/drops/chests/${chest_name}${level}.png"></img>
    <img class="floor" src="${IMAGES}/drops/floors/${chest_name}${level}.png"></img>
    ${`<img class="token" src="${IMAGES}/drops/tokens/${chest_name}${level}.png" ${boxOpenInfo.n_spins==1 ? `style = "left:45%;"`:""}></img>`.repeat(boxOpenInfo.n_spins)}
    `;
    if (boxOpenInfo.n_spins == 3) {
        
        var width = getComputedStyle(dropContainer).width;
        document.querySelectorAll(".token").forEach(function(token) {
            token.style = `transform: translateX(${parseInt(width)*27/558}px);`
        })
        // 27/558 * width
    }
    if (!clickedDropYet) {
        dropContainer.innerHTML += `<div id="clickHere" class="clash_font">Click here!</div>`;
    }
    dropContainer.onclick = function(){updateChest()};
}

function updateChest() {
    if (!clickedDropYet) {
        clickedDropYet = true;
        document.querySelector("#clickHere").classList.add("hidden");
    }

    if (boxOpenInfo.state == "spin") {
        var spin = boxOpenInfo.current_spin;
        var tokens = document.querySelectorAll(".token");
        var chest = document.querySelector(".chest");
        var floor = document.querySelector(".floor");
        // remove a token
        tokens[spin].classList.add("hidden");
        // upgrading
        if (boxOpenInfo.upgrade_locations.includes(spin)) {
            upgradeChest(boxOpenInfo, chest, floor, tokens)
        }
        // increment spin
        boxOpenInfo.current_spin += 1;
        if (boxOpenInfo.current_spin == boxOpenInfo.n_spins) {
            boxOpenInfo.state = "open";
        } else if (fast_open()) {
            setTimeout(updateChest, 35);
        }
    } else if(boxOpenInfo.state == "open") {
        displayReward();
    } else if (boxOpenInfo.state == "reward"){
        setupChest();
    }
}

function upgradeChest(boxOpenInfo, chest, floor, tokens) {
    console.log("upgrading!");
    var chest_name = chest.dataset.chest_name;
    var level = parseInt(chest.dataset.level) + 1;
    chest.dataset.level = level;
    chest.src = `${IMAGES}/drops/chests/${chest_name}${level}.png`;
    floor.src = `${IMAGES}/drops/floors/${chest_name}${level}.png`;
    tokens.forEach(function (token) {
        token.src = `${IMAGES}/drops/tokens/${chest_name}${level}.png`;
    })
}

function displayReward() {
    boxOpenInfo.state = "reward";
    var image = boxOpenInfo.image.replace("STATIC_IMAGES", IMAGES);
    dropContainer.innerHTML += `
    <div class="reward_name_large clash_font">${boxOpenInfo.reward_pname}</div>
    <img class="reward_large" src = "${image}">
    <div class="quantity_large clash_font">X${boxOpenInfo.quantity}</div>
    `;
    // ${boxOpenInfo.quantity}
    addToRewardsList(boxOpenInfo.reward_name, image, boxOpenInfo.quantity);
    // setTimeout(function() {}, 10);
    updateNum(boxOpenInfo.reward_name, boxOpenInfo.quantity);
}


function updateNum(reward_name, quantity) {
    //now includes an offsetWidth so no need for waiting!
    var reward = document.querySelector(`.rewardContainer[data-reward_name="${reward_name.trim()}"]`);
    var counter = reward.querySelector(".quantity_small");
    var prev = parseInt(counter.style.getPropertyValue("--num"));
    counter.style.setProperty("--num", quantity + prev);

    var img = reward.querySelector(".reward_small");
    img.classList.remove("bounce");
    void img.offsetWidth;
    img.classList.add("bounce");
}

function addToRewardsList(name, image, quantity) {
    var image = image.replace("STATIC_IMAGES", IMAGES)
    var reward_already_there = document.querySelector(`.rewardContainer[data-reward_name="${name}"]`);
    if (reward_already_there !== null) {
    }
    else {
       rewardList.insertAdjacentHTML('beforeend', `
        <div class = "rewardContainer" data-reward_name="${name}">
            <img class="reward_small bounce" src = "${image}">
            <div class="quantity_small clash_font counter" style="--num:0">X</div>
        </div>
        `);
    }
}

function openMultiple() {
    var num = parseInt(document.querySelector("input[name=number]").value);
    if (isNaN(num)) {alert("Not a valid number!")} else
    if (num == 0) {alert("...")} else
    if (num < 0) {alert("Please no negative numbers")} else
    if (num > 1000) {alert("Too many to do at once! up to 1000 please")} else{
    if (isNaN(levelInput.value)) {levelInput.value=16}
    var url = `${API}/openMultiple/num=${num}&tag=${tag}&drop_name=${drop_name}&level=${levelInput.value}`;
    fetch(url).then(function(response) {
        if (!response.ok) {return Promise.reject(response)}
        return response.json()
    }).then(function(data) {
        // each item in data has the following fields:
        // "reward_name": fields.String, #(default='test_name')
        // "reward_pname": fields.String,
        // "is_card": fields.Boolean,
        // "box_name": fields.String,
        // "quantity": fields.Integer,
        // "upgrade_locations": fields.List(fields.Integer),
        // "n_spins": fields.Integer,
        // "image": fields.Url(default = "https://api-assets.clashroyale.com/cards/300/jAj1Q5rclXxU9kVImGqSJxa4wEMfEhvwNQ_4jiGUuqg.png"

        // ADD everything to the rewards listfirst, THEN increment --num values!
        totals = {}
        data.rewards.forEach(function(reward) {
            var name = reward.reward_name;
            var quantity = reward.quantity;
            totals[name] = !(name in totals) ? quantity : totals[name] + quantity //add to it
            addToRewardsList(name, reward.image, quantity);
        })
        // only want the highest number!
        for (const name in totals) {
            // setTimeout(function(){ }, 10);
            updateNum(name, totals[name]);
        }

    }).catch(function(err) {
        console.log(`Error ${err}`);
        err.json().then((json) => {
            alert(json.message);
        })
    });
    }
}

// OTHER

function sortRewards() {
    var rewards = document.querySelectorAll(".rewardContainer");

    console.log(rewards)
    var out = Array.from(rewards).sort(compareRewardOrder);
    // console.log(out)
    // rewardList.appendChild(...out)
    console.log(out)
    out.forEach(function(node){       
        // node.innerHTML="helo!";
        node.querySelector(".reward_small").classList.remove("bounce")
        rewardList.appendChild(node);
    })
}

function compareRewardOrder(a, b){
    return rewardPositions[a.dataset.reward_name] - rewardPositions[b.dataset.reward_name];
}


drops.forEach(function(dropSet) {
    column = ""
    column += `<div class="dropSet flexbox">`;
    dropSet.forEach(function(name) {
        column += `
        <div class = "flexItem flexbox">
            <div class = "drop_small_container"
            data-drop_name = "${name}"
            style="border-color: ${dropColours[name]}; outline-color: ${dropColours[name]};">
                <img class = "drop_small" 
                onclick = "setDrop('${name}')"
                alt = "${dropPnames[name]}"
                src = "${IMAGES}/drops/chests/${name.replace("drop","chest")}.png">
            </div>
        </div>`;
    })
    column += `</div>`
    dropList.innerHTML += column;
})



// EVENTS

levelInput.oninput = function(thing) {
    if (levelInput.value == "") {
        return
    }
    if (levelInput.value > 16) {
        levelInput.value = 16;
    } else if(levelInput.value < 1) {
        levelInput.value = 1;
    }
}

document.querySelector("[name=tag_submit]").onclick = () => { // same as function() {
    if (LOCAL) {document.querySelector("[name=tag]").value="Q0JG9829L"}

    var search = initialise_tag();
    if (search.length > 0) {loadPlayer(search)}
}

document.querySelector("[name=sortRewards]").onclick = sortRewards;


document.querySelector("[name=fast_open]").onclick = function() {
    document.querySelector("[name=fast_open]").classList.toggle("active");
}

document.querySelector(".button[name=one_drop]").onclick = function(){  
    setupChest();
}
document.querySelector(".button[name=multiple_drops]").onclick = function () {
    openMultiple();
}

document.querySelector("[name=chest_level]").onmouseover = function() {
    levelInput.style.outlineWidth = "3.5px";
}
document.querySelector("[name=chest_level]").onmouseout = function() {
    console.log("u")
    levelInput.style.outlineWidth = "0px";
}

infoButton.onmouseover = function() {
    infoBox.classList.remove("hide");
}
infoButton.onmouseout = function() {
    infoBox.classList.add("hide");
}
infoBox.onmouseover = function() {
    infoBox.classList.remove("hide");
}
infoBox.onmouseout = function() {
    infoBox.classList.add("hide");
}

//enter key trigger for inputs

document.querySelector("input[name=tag]").addEventListener("keyup", function(event) {
    if (event.key === "Enter" || event.keyCode == 13) {
        document.querySelector("[name=tag_submit]").click();
    }
});

document.querySelector("input[name=number]").addEventListener("keyup", function(event) {
    if (event.key === "Enter" || event.keyCode == 13) {
        document.querySelector("[name=multiple_drops]").click();
    }
});

document.querySelector("[name=level_input]").addEventListener("keyup", function(event) {
    if (event.key == "Enter" || event.keyCode == 13) {
        document.querySelector("[name=one_drop]").click();
    }
});



// infoButton.style.left = `${banner.getBoundingClientRect().left + banner.clientWidth + 20}px`;
// infoBox.style.left = `${banner.getBoundingClientRect().left + banner.clientWidth + 20}px`;


setDrop("magic_lucky_drop_1");
