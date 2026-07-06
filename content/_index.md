---
# Leave the homepage title empty to use the site title
title: ''
summary: ''
date: 2026-07-05
type: landing

sections:
  - block: resume-biography-3
    content:
      # Choose a user profile to display (a folder name within `content/authors/`)
      username: me
      text: ''
      # Show a call-to-action button under your biography
      # button:
      #   text: Download CV
      #   url: /uploads/cv.pdf
      # headings:
      #   about: ''
      #   education: ''
      #   interests: ''
    design:
      background:
        gradient_mesh:
          enable: true
      name:
        size: md
      avatar:
        size: medium
        shape: circle

  - block: markdown
    id: cv
    content:
      title: Curriculum Vitae
      text: |
        My CV was last updated in May 2026. You can view and download the full document <a href="/uploads/cv.pdf" target="_blank">here</a>.
    design:
      columns: '1'
      
  - block: markdown
    id: mthesis
    content:
      title: Masters Thesis
      text: |
        My Masters Thesis was completed as part of my five-year B.S.+M.Sc. Dual Degree. You can read the full text <a href="/uploads/mthesis.pdf" target="_blank">here</a>. Note that this is only the first draft and it is still a work in progress.
    design:
      columns: '1'

  - block: markdown
    id: notes
    content:
      title: Notes
      text: |
        A collection of my ongoing mathematical notes and coursework. Please note that these are largely handwritten (older notes on paper, newer ones on an iPad and still newer ones in LaTeX).
        
        ### Complete notes

        These notes are comprehensive; almost all propositions and theorems are accompanied by complete proofs. I have also included examples, motivating concepts, and solved problems wherever necessary to provide a full picture of the subject.

        *   **Graph Theory:** These notes are a part of the course MA5109 (Autumn 2023-24) I took with Prof. Niranjan Balachandran. They cover three major topics - extremal graph theory, Graphons (aka graph limits) and colouring theory. These are handwritten. You can find them <a href="https://omjoglekar.github.io/math-notes/graph.pdf" target="_blank">here</a>.
        *   **Representation Theory of Finite Groups:** These are not a part of any course. I self-studied the topic with some guidance from Prof. Gopala K Srinivasan during the summer of 2024. They exhaustively cover almost every topic of the subject as a first introduction. Representation theory of the symmetric group is also covered towards the end. You can find them <a href="https://omjoglekar.github.io/math-notes/rep.pdf" target="_blank">here</a>.
        *   **Theory of Symmetric Functions:** These notes, too, aren't part of a course. I have studied this subject under the guidance of Prof. Arvind Ayyer during the summer of 2024. These cover the basic theory of symmetric functions but do NOT cover quasi-symmetric functions. The advanced and special topics are covered in the presentations. You can find the notes <a href="https://omjoglekar.github.io/math-notes/symmfunc.pdf" target="_blank">here</a>.

        ### Presentations

        A collection of presentation materials and slides from various talks I have given during my academic career.

        *   Communication over Graphs - <a href="https://omjoglekar.github.io/math-notes/commgraph.pdf" target="_blank">View PDF</a>
        *   Embedding into the Hypercube - <a href="https://omjoglekar.github.io/math-notes/embed.pdf" target="_blank">View PDF</a>
        *   Generating Function for Simple Characters of the Symmetric Group - <a href="https://omjoglekar.github.io/math-notes/frob.pdf" target="_blank">View PDF</a> | <a href="https://drive.google.com/file/d/1tQXkZvbv5N45JoLjvehYmB_KeDBe8xOl/view" target="_blank">Slides</a>
        *   The Hillman-Grassl Bijection - <a href="https://omjoglekar.github.io/math-notes/hillgrass.pdf" target="_blank">View PDF</a>
        *   The Matrix-Ball Construction for the RSK Algorithm - <a href="https://omjoglekar.github.io/math-notes/matrixball.pdf" target="_blank">View PDF</a>
        *   Murnaghan-Nakayama Lemma - <a href="https://omjoglekar.github.io/math-notes/murnak.pdf" target="_blank">View PDF</a>
        *   Definitions of the Schur Symmetric Polynomial - <a href="https://omjoglekar.github.io/math-notes/schur.pdf" target="_blank">View PDF</a>
        *   Thue's Theorem - <a href="https://omjoglekar.github.io/math-notes/thue.pdf" target="_blank">View PDF</a>
        *   Connectedness of O(p,q) and U(p,q) - <a href="https://omjoglekar.github.io/math-notes/opqupq.pdf" target="_blank">View PDF</a>
        *   Moore Graphs - <a href="https://omjoglekar.github.io/math-notes/moore.pdf" target="_blank">View PDF</a>
        *   Orthogonal Polynomials - <a href="https://omjoglekar.github.io/math-notes/orthpoly.pdf" target="_blank">View PDF</a>
        *   Perron-Frobenius Theory - <a href="https://omjoglekar.github.io/math-notes/perrfrob.pdf" target="_blank">View PDF</a> | <a href="https://drive.google.com/file/d/1tQXkZvbv5N45JoLjvehYmB_KeDBe8xOl/view" target="_blank">Slides</a>
        *   Delsarte's bound on binary code sizes - <a href="https://omjoglekar.github.io/math-notes/delbinarybound.pdf" target="_blank">View PDF</a>

        ### Summary notes

        These handwritten notes are strictly structural summaries. They distil a course down to its bare essentials: definitions and theorem statements. From a purely technical standpoint, a mathematical course is complete once these are established, as the proofs naturally follow. They serve as excellent quick-reference guides.

        *   MA 109 - Calculus I - Autumn 2021-22 - <a href="https://omjoglekar.github.io/math-notes/MA109.pdf" target="_blank">View PDF</a>
        *   MA 111 - Calculus II - Autumn 2021-22 - <a href="https://omjoglekar.github.io/math-notes/MA111.pdf" target="_blank">View PDF</a>
        *   MA 106 - Intro to Linear Algebra - Spring 2021-22 - <a href="https://omjoglekar.github.io/math-notes/MA106.pdf" target="_blank">View PDF</a>
        *   MA 108 - Intro to Differential Equations - Spring 2021-22 - <a href="https://omjoglekar.github.io/math-notes/MA108.pdf" target="_blank">View PDF</a>
        *   MA 403 - Real Analysis - Autumn 2022-23 - <a href="https://omjoglekar.github.io/math-notes/real.pdf" target="_blank">View PDF</a>
        *   MA 419 - Basic Algebra - Autumn 2022-23 - <a href="https://omjoglekar.github.io/math-notes/basic.pdf" target="_blank">View PDF</a>
        *   MA 417 - Ordinary Differential Equations - Autumn 2023-24 - <a href="https://omjoglekar.github.io/math-notes/ODE.pdf" target="_blank">View PDF</a>
        *   SI 427 - Probability I - Autumn 2023-24 - <a href="https://omjoglekar.github.io/math-notes/probab.pdf" target="_blank">View PDF</a>
        
    design:
      columns: '1'

  - block: markdown
    id: puzzling
    content:
      title: Puzzling
      text: |
        I am an avid enthusiast of logic puzzles, though I maintain a strict preference for games with logically deducible, unique solutions. Nothing is quite as frustrating as a puzzle that relies on ambiguity or forces a guess, such as _NYT Pips_. To counter this, I am currently programming my own Pips maker and solver.

        I am also fascinated by _nonograms_ (often called _picross_ or _griddlers_). I have already built a solver for these, but I am equally captivated by the artistic design aspect—creating a distinct image and then mathematically verifying if it can be reverse-engineered as a unique solution (the webtool is available <a href="/nonograms/" target="_blank">here</a>. Feel free to look around and create your own art pieces. You may use the export button and e-mail them to me!).

        My daily routine involves tackling the 'special daily' (also weekly and monthly) (extremely large) variants of several grid-based logic puzzles:
        *   <a href="https://www.puzzles-mobile.com/galaxies/special/daily" target="_blank">_Galaxies_</a>
        *   <a href="https://www.puzzles-mobile.com/light-up/special/daily" target="_blank">_Light Up_</a> (also known as Akari)
        *   <a href="https://www.puzzles-mobile.com/bridges/special/daily" target="_blank">_Hashiwokakeru_</a> (Bridges)

        On the same <a href="https://www.puzzles-mobile.com" target="_blank">platform</a>, I regularly play _Tapa_, _Slitherlink_, _Hitori_, _Kakuro_, and _Queens_ (often called _Star Battle_). However, I am currently locked in a battle of wits with _Aquariums_. I am genuinely unsure if the game design is flawed—expecting the player to essentially execute a blind depth-first search (DFS) to stumble upon the unique solution—or if it is simply a skill issue on my end and I am failing to spot the forced logic! 

        Beyond grid logic, I enjoy alternative formats like <a href="https://dailygames.discover.google.com/games/tic-tac-go" target="_blank">_Tic-Tac-Go_</a>. 

        I also dabble in the daily English word games from the New York Times, including _Strands_, _Connections_, _Wordle_, the _Mini_, and the _Midi_. I leave the full daily Crossword well alone; it remains entirely too intimidating.

        **Coming Soon:** I am currently in the process of inventing and designing my very own original puzzle called _Twin Line_.
        
    design:
      columns: '1'

  - block: markdown
    id: personal
    content:
      title: Personal
      text: |
        When I am not doing mathematics, I keep myself busy with a variety of hobbies spanning linguistics, reading, sports, and baking.

        ### Linguistics & Shrunkas
        I speak six natural languages: English, Marathi, Kannada, Hindi, Japanese, and Tamil. While learning them, I realised that natural languages are often extremely and unnecessarily complicated. This inspired me to construct my own language, **Shrunkas**. The core philosophy is absolute simplicity. The following are some of the simplifications I am exploring: no grammatical gender for objects or nouns, no plural forms unless strictly necessary, and condensing complex pronouns (I/me/myself/mine) into a single word. I have also designed a highly simplified, purely phonetic writing script for it—the letters do not have independent names and are read out directly (similar to Devanagari). The vocabulary and language mechanics are currently under active development. You can view the script documentation <a href="https://drive.google.com/file/d/1swuz9HYBExBDMTKdLEUD-RSZF6CxZJZj/view?usp=sharing" target="_blank">here</a>.

        ### Reading & Horror Fiction
        I read extensively, though I am incredibly picky and read *strictly* fantasy fiction. My reading journey progressed from *Geronimo Stilton* to *The Famous Five* and *Secret Seven*, then onto *Goosebumps*, *Percy Jackson*, and *The Kane Chronicles*. I even tried Agatha Christie but dropped her work simply because it wasn't fantasy! Currently, I am reading *Game of Thrones* alongside various fan fiction.

        Beyond traditional books, I am a massive fan of internet horror, particularly creepypastas and Reddit's r/nosleep community. Some of my absolute favourite stories include:
        *   <a href="https://www.creepypasta.com/smile-dog/" target="_blank">Smile Dog</a>
        *   <a href="https://www.creepypasta.com/it-wasnt-a-reindeer/" target="_blank">It Wasn't a Reindeer</a>
        *   <a href="https://www.creepypasta.com/psychosis/" target="_blank">Psychosis</a>
        *   <a href="https://www.creepypasta.com/bedtime/" target="_blank">Bedtime</a>
        *   <a href="https://www.reddit.com/r/nosleep/comments/sva7z6/my_wife_has_been_peeking_at_me_from_around/" target="_blank">My wife has been peeking at me from around corners</a> (r/nosleep)

        ### General Hobbies
        I love the outdoor and sports in general. I strongly believe that sports are meant to be played, not watched—I find watching other people play extremely boring! My favourite sport is football (proper football, absolutely not the American version). Beyond the pitch, I love trekking, cycling, and swimming. I am also an avid runner and frequently participate in 10km races. I do plan to finish a full marathon at some point in my life!

        I also love baking whenever I have the time. I focus almost exclusively on creating sweets. I don't listen to a massive volume of music, but when I do, it is predominantly J-pop. My favourite band is Tayori, and I also thoroughly enjoy Yoasobi. My favourite vocalists include Isui, Ikuta Lilas, Milet, Aimer, and Kenshi Yonezu.

        ### Anime
        I watch a lot of anime across a wide variety of genres. You can view my complete watched list (updated regularly) <a href="/anime/">here</a>.

        If you are just looking for my top-tier, all-time favourite recommendations, here they are:
        *   **My Absolute Favourites (All Genres):** *One Piece*, *Assassination Classroom*, *Mitsudomoe*, *Akudama Drive*
        *   **Action / Battle:** *One Piece*, *Bleach*, *Mob Psycho 100*
        *   **Isekai:** *Mushoku Tensei*, *No Game No Life*, *Overlord*
        *   **Psychological / Mind-Games:** *Tomodachi Game*, *Code Geass*, *Zankyou no Terror*
        *   **Dark Fantasy / Horror / Survival:** *Demon Slayer*, *Chainsaw Man*, *Hell's Paradise*, *Dororo*, *Vinland Saga*, *Takopi's Original Sin*
        *   **Romance / Drama:** *Your Lie in April*, *Fruits Basket*, *Golden Time*, *Angel Beats*
        *   **Romcom:** *Kaguya-sama: Love Is War* (goated romcom ), *Toradora!*
        *   **Comedy / Parody:** *Grand Blue*, *Konosuba*, *One Punch Man*, *Haven't You Heard? I'm Sakamoto*
        *   **Ecchi / Harem:** *Prison School*, *Oruchuban Ebichu*
        *   **Sci-Fi / Competitions:** *Food Wars!*, *Blue Lock*
        *   **Manga:** *Berserk* (absolute peak)
        
    design:
      columns: '1'
---