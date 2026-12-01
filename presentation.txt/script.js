// Raccourci pour récupérer un élément de la page par son id
const $ = id => document.getElementById(id);

/* ============================================================
   Classe Ordinateur (Question 1)
   Elle propose un nombre d'allumettes à retirer
   ============================================================ */
class Ordinateur {
  constructor() {
    this.nom = "L’ordinateur";
  }

  // Mode facile : nombre aléatoire entre 1 et 3
  propositionOrdinateur() {
    return Math.floor(Math.random() * 3) + 1;
  }

  // Mode difficile (IA) : on retire (restantes % 4) pour laisser un multiple de 4
  // Si le reste est 0, la position est perdante, on joue 1
  propositionIA(n) {
    return (n % 4) || 1;
  }
}

/* ============================================================
   Classe Joueur (Questions 2 et 3)
   ============================================================ */
class Joueur {
  constructor(nom) {
    this.nom = nom;
  }

  // Vérifie que le nombre choisi est bien compris entre 1 et 3
  // Retourne le nombre si c'est bon, 0 sinon
  propositionJoueur(nb) {
    if (nb < 1 || nb > 3) {
      return 0;
    }
    return nb;
  }
}

/* ============================================================
   Classe Jeu
   Elle contient l'attribut nbAllumettes et les méthodes
   afficherAllumettes, commencerJeu et menuJeu
   ============================================================ */
class Jeu {
  constructor() {
    this.nbAllumettes = 17;   // allumettes restantes
    this.nbDepart = 17;       // allumettes au début de la partie
    this.mode = "FACILE";     // FACILE, IA ou JVJ
    this.joueurs = [];        // les deux joueurs (Joueur ou Ordinateur)
    this.ordinateur = new Ordinateur();
    this.tour = 0;            // 0 = premier joueur, 1 = deuxième joueur
    this.fini = false;
    this.vainqueur = null;
    this.occupe = false;      // vrai quand l'ordinateur réfléchit
    this.numeroPartie = 0;    // pour ignorer le coup de l'ordinateur si on relance une partie
  }

  // Ajoute une ligne en haut de l'historique
  ajouterLog(texte) {
    const li = document.createElement("li");
    li.textContent = texte;
    $("log").prepend(li);
  }

  // Question 4 : afficher les allumettes (ici sous forme de bâtonnets)
  afficherAllumettes() {
    const board = $("board");
    board.innerHTML = "";
    for (let i = 0; i < this.nbDepart; i++) {
      const m = document.createElement("div");
      m.className = "m" + (i >= this.nbAllumettes ? " gone" : "");
      board.appendChild(m);
    }
  }

  // Affiche les boutons « Retirer 1/2/3 » (ou « Rejouer » à la fin)
  afficherActions() {
    const box = $("actions");
    box.innerHTML = "";

    if (this.fini) {
      const b = document.createElement("button");
      b.textContent = "Rejouer";
      b.onclick = () => this.commencerJeu();
      box.appendChild(b);
      return;
    }

    const humain = this.mode === "JVJ" || this.tour === 0;
    for (let k = 1; k <= 3; k++) {
      const b = document.createElement("button");
      b.textContent = "Retirer " + k;
      b.disabled = !humain || this.occupe || k > this.nbAllumettes;
      b.onclick = () => this.jouer(k);
      box.appendChild(b);
    }
  }

  // Affiche à qui c'est le tour, ou le vainqueur
  afficherStatut() {
    const s = $("status");
    s.innerHTML = "";

    if (this.fini) {
      s.className = "status win";
      s.textContent = "« " + this.joueurs[this.vainqueur].nom + " » prend la dernière allumette : victoire !";
      return;
    }

    s.className = "status";
    s.append("Tour de " + this.joueurs[this.tour].nom + " ");
    const c = document.createElement("span");
    c.className = "count";
    c.textContent = "(" + this.nbAllumettes + " allumette" + (this.nbAllumettes > 1 ? "s" : "") + ")";
    s.appendChild(c);
  }

  // Met tout l'affichage à jour
  rendre() {
    this.afficherAllumettes();
    this.afficherStatut();
    this.afficherActions();
  }

  // Questions 5, 6 et 7 : retirer des allumettes, changer de joueur, trouver le vainqueur
  jouer(nb) {
    if (this.fini) return;

    // Si c'est un vrai joueur, on vérifie son choix (Question 3)
    const joueur = this.joueurs[this.tour];
    if (joueur instanceof Joueur) {
      nb = joueur.propositionJoueur(nb);
      if (nb === 0) return; // choix invalide : on ne fait rien
    }

    nb = Math.min(nb, this.nbAllumettes); // on ne retire pas plus que ce qu'il reste
    this.nbAllumettes -= nb;
    this.ajouterLog(joueur.nom + " retire " + nb + " (reste " + this.nbAllumettes + ").");

    // Celui qui prend la dernière allumette gagne
    if (this.nbAllumettes === 0) {
      this.fini = true;
      this.vainqueur = this.tour;
      this.occupe = false;
      this.rendre();
      return;
    }

    this.tour = 1 - this.tour; // on passe à l'autre joueur
    this.tourSuivant();
  }

  // Prépare le tour suivant (si c'est l'ordinateur, il joue tout seul)
  tourSuivant() {
    const ordi = this.mode !== "JVJ" && this.tour === 1;
    this.occupe = ordi;
    this.rendre();

    if (ordi) {
      const partie = this.numeroPartie;
      // petite pause pour voir le coup de l'ordinateur
      setTimeout(() => {
        if (partie !== this.numeroPartie) return; // une nouvelle partie a été lancée entre-temps
        const nb = this.mode === "IA"
          ? this.ordinateur.propositionIA(this.nbAllumettes)
          : Math.min(this.ordinateur.propositionOrdinateur(), this.nbAllumettes);
        this.occupe = false;
        this.jouer(nb);
      }, 900);
    }
  }

  // Question 8 : lit les réglages du menu, puis lance une partie
  commencerJeu() {
    const n = parseInt($("nbInit").value, 10);
    if (!Number.isInteger(n) || n < 5 || n > 50) {
      $("status").textContent = "Entrez un nombre d’allumettes entre 5 et 50.";
      return;
    }

    this.numeroPartie++;
    this.nbDepart = this.nbAllumettes = n;
    this.mode = $("mode").value;
    this.tour = parseInt($("premier").value, 10);
    this.fini = false;
    this.vainqueur = null;

    // Création des deux joueurs selon le mode
    if (this.mode === "JVJ") {
      this.joueurs = [new Joueur("Joueur 1"), new Joueur("Joueur 2")];
    } else {
      this.joueurs = [new Joueur("Vous"), this.ordinateur];
    }

    $("log").innerHTML = "";
    this.ajouterLog("Nouvelle partie : " + n + " allumettes, " + this.joueurs[this.tour].nom + " commence.");
    this.tourSuivant();
  }

  // Ici il est affiché dans la page : on relie juste le bouton « Nouvelle partie »
  menuJeu() {
    $("start").onclick = () => this.commencerJeu();
  }
}

const a = new Jeu();
a.menuJeu();