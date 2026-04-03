const countEl = document.getElementById("count");
const refreshBtn = document.getElementById("refresh");

async function fetchCount() {

    try {
        const res = await fetch("http://localhost:3000/count");
        const data = await res.json();

        countEl.textContent = data.count;
    } catch(err) {
        countEl.textContent = "Error"
    }
    
};

refreshBtn.addEventListener("click", fetchCount);

//init load
fetchCount();