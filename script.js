console.log("java script")

let currentosongs = new Audio();
let songs;
let currfolder;
let currentTrack;
let albums = [];

async function getsongs(folder) {
    currfolder = folder;
    const album = albums.find(album => album.folder === folder);
    if (!album) {
        throw new Error(`Playlist not found: ${folder}`);
    }
    songs = album.tracks;
    //list all songs as playlists
    let songul = document.querySelector(".songlist").getElementsByTagName("ul")[0]
    songul.innerHTML = ""
    for (const song of songs) {
        songul.innerHTML = songul.innerHTML + `<li>
                        <img class="invert" src="img/music.svg" alt="">
                        <div class="info">
                            <div>${song}</div>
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
    currentTrack = track;
    currentosongs.src = new URL(`${currfolder}/${encodeURIComponent(track)}`, document.baseURI).href
    if (!pause) {
        currentosongs.play();
        play.src = "img/pause.svg"
    }
    document.querySelector(".songinfo").innerHTML = track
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
    const response = await fetch(new URL("songs/catalog.json", document.baseURI));
    if (!response.ok) {
        throw new Error(`Could not load playlist catalog: ${response.status}`);
    }
    albums = await response.json();
    let cardContainer = document.querySelector(".card-container")
    cardContainer.innerHTML = albums.map(album => `<div data-folder="${album.folder}" class="card">
                        <div class="play">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                                xmlns="http://www.w3.org/2000/svg">
                                <path d="M5 20V4L19 12L5 20Z" stroke="#141834" fill="#000" stroke-width="1.5"
                                    stroke-linejoin="round" />
                            </svg>
                        </div>
                        <img src="${new URL(`${album.folder}/cover.jpg`, document.baseURI).href}" alt="">
                        <h2>${album.title}</h2>
                        <p>${album.description}</p>
                    </div>`).join("")

    cardContainer.addEventListener("click", async event => {
        const card = event.target.closest(".card");
        if (!card) {
            return;
        }
        await getsongs(card.dataset.folder);
        if (songs.length > 0) {
            playMusic(songs[0]);
        }
    })
}
//get the list of all the songs
async function main() {

    await displayAlbums()
    await getsongs("songs/fev")
    if (songs.length > 0) {
        playMusic(songs[0], true)
    }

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
        let index = songs.indexOf(currentTrack)

        if (index - 1 >= 0) {
            playMusic(songs[index - 1])
        }
    })
    next.addEventListener("click", () => {
        // console.log("next clicked")
        currentosongs.pause()
        let index = songs.indexOf(currentTrack)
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