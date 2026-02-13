const gameContainer = document.getElementById("game-container");
const questionBox = document.getElementById("questionBox");
const player = document.getElementById("player");
const platformsContainer = document.getElementById("platforms");
const scoreDisplay = document.getElementById("score");
const levelDisplay = document.getElementById("level");
const livesDisplay = document.getElementById("lives");

let questions = [];
let currentQuestionIndex = 0;
let score = 0;
let level = 1;
let lives = 3;

let playerPosition = {
    left : 50
};


function updateUI() {
    scoreDisplay.innerText = `Score: ${score}`;
    levelDisplay.innerText = `Level: ${level}`;
    livesDisplay.innerHTML = `Lives: ${lives}`;
}

function renderPlatforms() {

    //Clear old platforms
    platformsContainer.innerHTML = "";

    //Get current question options
    const options = questions[currentQuestionIndex].options;

    //Create a platforms for each option
    options.forEach(option => {
        const platform = document.createElement("div");
        platform.classList.add("platform");
        platform.innerText = option;

        //Add click behavior
        platform.addEventListener("click", () => {
            checkAnswer(option, platform);
        });

        platformsContainer.appendChild(platform);
    });
}

function showQuestion(){
    //GAME COMPLETE CHECK
    if (currentQuestionIndex >= questions.length) {
        showWinScreen();
        return;
    }


    const currentQuestion = questions[currentQuestionIndex];
    questionBox.innerText = currentQuestion.question;
    renderPlatforms();
}


function checkAnswer(answer, platform){
    const correctAnswer = questions[currentQuestionIndex].correct;

    document.querySelectorAll(".platform").forEach(btn => {
        btn.style.pointerEvents = "none";
    });

    if(answer === correctAnswer){
        platform.classList.add("correct");
    
        score += 10;
        level++;
        updateUI();

    //Move player forward
    playerPosition.left += 120;
    player.style.left = playerPosition.left + "px";
    player.classList.add("walk");
    setTimeout(() =>player.classList.remove("walk"),400);

    //Load next question after short delay
    setTimeout(() => {
        currentQuestionIndex++;
        showQuestion();
    },800);

    } else  {
        platform.classList.add("wrong");
        lives--;
        updateUI();

        if(lives <= 0){
            setTimeout(showGameOver,800);
        } else {
            setTimeout(showQuestion,800);
        }
    }
}

function showGameOver(){
    gameContainer.innerHTML = `
        <div class="game-screen">
            <h1>GAME OVER</h1>
            <h2>Final Score: ${score}</h2>
            <button onclick="restartGame()">Try Again</button>
        </div>
    `;
}

function showWinScreen(){
    gameContainer.innerHTML =  `
        <div class="game-screen">
            <h1>YOU WIN!</h1>
            <h2> Final Score: ${score}</h2>
            <button omclick="restartGame()">Play Again</button>
        </div> 
    `;
}

function restartGame(){
    location.reload();
}

//Fetch questions fom API

async function fetchQuestions() {
    try{
        const res = await fetch("https://opentdb.com/api.php?amount=10&category=18&difficulty=easy&type=multiple");
        const data = await res.json();

        //Map API questions to game format
        questions = data.results.map(q =>{
            //Combine correct + incorrect answers
            const options = [...q.incorrect_answers, q.correct_answer];

            //Shuffle options
            for(let i = options.length - 1; i > 0; i--){
                const j = Math.floor(Math.random() * (i + 1));
                [options[i], options[j]] = [options[j], options[i]];
            }

            return{
                question: decodeHTML(q.question),
                options: options.map(decodeHTML),
                correct:decodeHTML(q.correct_answer)
            };
        });

        //Start game
        updateUI();
        showQuestion();

    } catch (err) {
        console.error("Failed to fetch questions:", err);
        questionBox.innerText = "Failed to load questions.";
    }
    
}

function decodeHTML(html){
    const txt = document.createElement("textarea");
    txt.innerHTML = html;
    return txt.value;
}

document.addEventListener("keydown", (e)=>{
    if(e.key === "ArrowRight"){
        playerPosition.left += 20;
        player.style.left = playerPosition.left + "px";
    }
    if(e.key === "ArrowLeft"){
        playerPosition.left -= 20;
        player.style.left = playerPosition.left + "px"
    }
})

fetchQuestions();


