console.log("java script")

let currentosongs = new Audio();
let songs;
let currfolder;

async function getsongs(folder) {
    currfolder = folder;
    let a = await fetch(`http://127.0.0.1:5500/${folder}/`)
    let response = await a.text();
    // console.log(response)

    let div = document.createElement("div")
    div.innerHTML = response;
    let as = div.getElementsByTagName("a")
    songs = []
    for (let index = 0; index < as.length; index++) {
        const element = as[index];
        if (element.href.endsWith("mp3")) {
            songs.push(element.href.split(`${folder}/`)[1])
        }
    }
    //list all songs as playlists
    let songul = document.querySelector(".songlist").getElementsByTagName("ul")[0]
    songul.innerHTML = ""
    for (const song of songs) {
        songul.innerHTML = songul.innerHTML + `<li>
                        <img class="invert" src="img/music.svg" alt="">
                        <div class="info">
                            <div>${song.replaceAll("%20", " ")}</div>
                            <div>Nayan</div>
                        </div>
                        <div class="playnow">
                            <span>Play Now</span>
                        <img class="invert" width="25px" src="img/play.svg" alt="">
                        </div></li>`;
    }

    //attach an event listners to each song
    Array.from(document.querySelector(".songlist").getElementsByTagName("li")).forEach(e => {
        e.addEventListener("click", element => {
            // console.log(e.querySelector(".info").firstElementChild.innerHTML)
            playMusic(e.querySelector(".info").firstElementChild.innerHTML.trim())
        })
    })
    return songs;
}

const playMusic = (track, pause = false) => {
    // let audio = new Audio("/songs/" + track)
    currentosongs.src = `/${currfolder}/` + track
    if (!pause) {
        currentosongs.play();
        play.src = "img/pause.svg"
    }
    document.querySelector(".songinfo").innerHTML = decodeURI(track)
    document.querySelector(".songtime").innerHTML = "00:00 / 00:00"
}

function secondsToMinutesSeconds(seconds) {

    if (isNaN(seconds) || seconds < 0) {

        return "00:00";
    }
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    const formattedMinutes = String(minutes).padStart(2, '0');
    const formattedSeconds = String(remainingSeconds).padStart(2, '0');
    return `${formattedMinutes} : ${formattedSeconds}`;

}
async function displayAlbums() {
    let a = await fetch(`http://127.0.0.1:5500/songs/`)
    let response = await a.text();
    // console.log(response)
    let cardContainer = document.querySelector(".card-container")
    let div = document.createElement("div")
    div.innerHTML = response;
    let anchors = div.getElementsByTagName("a")
    let array = Array.from(anchors)
    for (let index = 0; index < array.length; index++) {
        const e = array[index];


        if (e.href.includes("/songs/")) {
            let folder = (e.href.split("songs/").slice(-1)[0])

            // get the meta data of the folder 
            let a = await fetch(`http://127.0.0.1:5500/songs/${folder}/info.json`)
            let response = await a.json();
            cardContainer.innerHTML = cardContainer.innerHTML + `<div data-folder="${folder}" class="card">
                        <div class="play">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                                xmlns="http://www.w3.org/2000/svg">
                                <path d="M5 20V4L19 12L5 20Z" stroke="#141834" fill="#000" stroke-width="1.5"
                                    stroke-linejoin="round" />
                            </svg>
                        </div>
                        <img src="/songs/${folder}/cover.jpg" alt="">
                        <h2>${response.title}</h2>
                        <p>${response.description}</p>
                    </div>`
            //load the playlist whenever a card is clicked
            Array.from(document.getElementsByClassName("card")).forEach(e => {
                e.addEventListener("click", async item => {
                    songs = await getsongs(`songs/${item.currentTarget.dataset.folder}`)
                    playMusic(songs[0])
                })
            })

        }

    }
}
//get the list of all the songs
async function main() {

    await getsongs("songs/fev")
    playMusic(songs[0], true)

    //display all the albums in the page
    displayAlbums()



    //attach an event listner to play next and previous song
    play.addEventListener("click", () => {
        if (currentosongs.paused) {
            currentosongs.play()
            play.src = "img/pause.svg"
        } else {
            currentosongs.pause()
            play.src = "img/play.svg"
        }
    })


    //listen for timeupdate event
    currentosongs.addEventListener("timeupdate", () => {
        // console.log(currentosongs.currentTime, currentosongs.duration);
        document.querySelector(".songtime").innerHTML = `${secondsToMinutesSeconds(currentosongs.currentTime)} / ${secondsToMinutesSeconds(currentosongs.duration)}`
        document.querySelector(".circle").style.left = (currentosongs.currentTime / currentosongs.duration) * 100 + "%"

    })
    //adding event listner to seekbar
    document.querySelector(".seekbar").addEventListener("click", e => {
        let percent = (e.offsetX / e.target.getBoundingClientRect().width) * 100;
        document.querySelector(".circle").style.left = percent + "%";
        currentosongs.currentTime = (currentosongs.duration) * percent / 100
    })

    //adding event listner to hamburger;
    document.querySelector(".hamburger").addEventListener("click", (e) => {
        document.querySelector(".left").style.left = "0";
    })
    //adding event listner for close
    document.querySelector(".closebutton").addEventListener("click", (e) => {
        document.querySelector(".left").style.left = "-120%";
    })
    //add event listner to previous and next
    previous.addEventListener("click", () => {
        // console.log("Previous clicked")
        // console.log(currentosongs)
        currentosongs.pause()
        let index = songs.indexOf(currentosongs.src.split("/").slice(-1)[0])

        if (index - 1 >= 0) {
            playMusic(songs[index - 1])
        }
    })
    next.addEventListener("click", () => {
        // console.log("next clicked")
        currentosongs.pause()
        let index = songs.indexOf(currentosongs.src.split("/").slice(-1)[0])
        // console.log(songs.length)
        if (index + 1 <= songs.length - 1) {
            playMusic(songs[index + 1])
        }

    })
    //add an event listner to volume bar
    document.querySelector(".mutebutton").getElementsByTagName("input")[0].addEventListener("change", (e) => {
        currentosongs.volume = parseInt(e.target.value) / 100
    })

    // add event listner for mute 
    document.querySelector(".volume").addEventListener("click", e => {
        if (e.target.src.includes("volume.svg")) {
            e.target.src = e.target.src.replace("volume.svg", "mute.svg")
            currentosongs.volume = 0;
            document.querySelector(".mutebutton").getElementsByTagName("input")[0].value = 0;
        } else {
            currentosongs.volume = .5;
            document.querySelector(".mutebutton").getElementsByTagName("input")[0] = 50;
            e.target.src = e.target.src.replace("mute.svg", "volume.svg")
        }
    })

}
main()