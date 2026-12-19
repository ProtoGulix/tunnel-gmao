#!/bin/sh
# Prépare deploy/.env avec des secrets aléatoires (ADR 0002).
#   ./install.sh [email-admin]
# L'e-mail peut aussi venir de la variable ADMIN_EMAIL, sinon il est demandé.
# Le mot de passe du premier administrateur est saisi au clavier (ou ADMIN_PASSWORD) ;
# sans terminal ni variable, il est tiré au hasard. Il n'est jamais affiché.
# PUBLIC_URL (facultatif) fixe l'adresse publique, par exemple https://gmao.exemple.fr.
# Ne remplace jamais un .env existant : les secrets en place restent valables.
set -eu

DIR=$(cd "$(dirname "$0")" && pwd)
ENV_FILE="$DIR/.env"

if [ -e "$ENV_FILE" ]; then
    echo "$ENV_FILE existe déjà : rien n'est modifié."
    exit 0
fi

# Chaîne aléatoire alphanumérique de longueur $1 (sûre dans une URL de connexion).
random() {
    LC_ALL=C tr -dc 'A-Za-z0-9' < /dev/urandom | head -c "$1"
}

email="${1:-${ADMIN_EMAIL:-}}"
if [ -z "$email" ]; then
    printf "E-mail du premier administrateur : "
    read -r email
fi
case "$email" in
    ''|*[!A-Za-z0-9._%+@-]*|*@*@*|@*|*@) echo "E-mail invalide : $email" >&2; exit 1 ;;
    *@*.*) ;;
    *) echo "E-mail invalide : $email" >&2; exit 1 ;;
esac

# Saisie masquée, deux fois. Pas d'apostrophe : la valeur est écrite entre apostrophes
# dans .env (aucune substitution de $ par docker compose).
ask_password() {
    while :; do
        printf "Mot de passe du premier administrateur (12 caractères au moins) : " >&2
        stty -echo; read -r first; stty echo; echo >&2
        printf "Confirmation : " >&2
        stty -echo; read -r second; stty echo; echo >&2
        if [ "$first" != "$second" ]; then echo "Les deux saisies diffèrent." >&2; continue; fi
        if [ "${#first}" -lt 12 ]; then echo "Trop court." >&2; continue; fi
        case "$first" in *"'"*) echo "Apostrophe non acceptée." >&2; continue ;; esac
        printf '%s' "$first"
        return
    done
}

if [ -n "${ADMIN_PASSWORD:-}" ]; then
    admin_password="$ADMIN_PASSWORD"
    case "$admin_password" in *"'"*) echo "ADMIN_PASSWORD : apostrophe non acceptée." >&2; exit 1 ;; esac
    [ "${#admin_password}" -ge 12 ] || { echo "ADMIN_PASSWORD : 12 caractères au moins." >&2; exit 1; }
    password_origin="ADMIN_PASSWORD"
elif [ -t 0 ]; then
    trap 'stty echo' INT TERM
    admin_password=$(ask_password)
    password_origin="saisie"
else
    admin_password=$(random 20)
    password_origin="aléatoire"
fi

umask 077
tmp=$(mktemp "$DIR/.env.XXXXXX")
trap 'rm -f "$tmp"' EXIT

sed \
    -e "s|^DB_OWNER_PASSWORD=.*|DB_OWNER_PASSWORD=$(random 32)|" \
    -e "s|^DB_APP_PASSWORD=.*|DB_APP_PASSWORD=$(random 32)|" \
    -e "s|^JWT_SECRET_KEY=.*|JWT_SECRET_KEY=$(random 64)|" \
    -e "s|^ADMIN_EMAIL=.*|ADMIN_EMAIL=$email|" \
    -e "/^ADMIN_INITIAL_PASSWORD=/d" \
    "$DIR/.env.example" > "$tmp"
printf "ADMIN_INITIAL_PASSWORD='%s'\n" "$admin_password" >> "$tmp"

if [ -n "${PUBLIC_URL:-}" ]; then
    case "$PUBLIC_URL" in
        *[!A-Za-z0-9:/._-]*) echo "PUBLIC_URL invalide." >&2; exit 1 ;;
    esac
    sed -i -e "s|^PUBLIC_URL=.*|PUBLIC_URL=$PUBLIC_URL|" "$tmp"
fi

chmod 600 "$tmp"
# ln refuse d'écraser : protège d'un .env créé entre-temps.
ln "$tmp" "$ENV_FILE"
echo "Créé : $ENV_FILE (lisible par vous seul)."
if [ "$password_origin" = "aléatoire" ]; then
    echo "Mot de passe du premier administrateur (aléatoire) : ADMIN_INITIAL_PASSWORD dans ce fichier."
else
    echo "Mot de passe du premier administrateur : celui saisi ($password_origin)."
fi
echo "Après le premier démarrage, la ligne ADMIN_INITIAL_PASSWORD peut être retirée de .env."
echo "Étape suivante : cd $DIR && docker compose up -d --build"
