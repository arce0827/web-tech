const sarasoKonteineris = document.querySelector('#fakultetai');

function apsaugoti(tekstas) {
    return String(tekstas)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;');
}

function dalykoHtml(d) {
    const dest = d.destytojas;
    return `
        <li>
            <strong>${apsaugoti(d.kodas)}</strong> – ${apsaugoti(d.dalyko_pavadinimas)}
            (${apsaugoti(d.kreditai)} kr., vidurkis ${apsaugoti(d.studentu_pazymiu_vidurkis)})
            <br>Dėstytojas: ${apsaugoti(dest.laipsnis)} ${apsaugoti(dest.vardas)} ${apsaugoti(dest.pavarde)}
        </li>`;
}

function programosHtml(p) {
    const erasmus = p.erasmus_partneris
        ? `<p class="erasmus">Erasmus partneris: ${apsaugoti(p.erasmus_partneris.erasmus_universitetas)} (${apsaugoti(p.erasmus_partneris.salis)})</p>`
        : '';

    return `
        <li>
            <strong>${apsaugoti(p.studiju_programos_pavadinimas)}</strong> (${apsaugoti(p.lygis)})
            ${erasmus}
            <ul class="dalykai-sarasas">${p.dalykas.map(dalykoHtml).join('')}</ul>
        </li>`;
}

function fakultetoHtml(f) {
    const a = f.adresas;
    return `
        <article class="fakultetas" id="fakultetas-${f.id}">
            <header>
                <h3>${apsaugoti(f.fakulteto_pavadinimas)}</h3>
                <p class="info">
                    Įsteigtas: <time datetime="${apsaugoti(f.fakulteto_isteigimo_data)}">${apsaugoti(f.fakulteto_isteigimo_data)}</time>
                </p>
                <address>${apsaugoti(a.gatve)}, ${apsaugoti(a.miestas)}, ${apsaugoti(a.pasto_kodas)}</address>
            </header>
            <ul class="programos">${f.programa.map(programosHtml).join('')}</ul>
            <footer class="korteles-mygtukai">
                <button type="button" class="redaguoti" data-id="${f.id}">Redaguoti</button>
                <button type="button" class="istrinti" data-id="${f.id}">Ištrinti</button>
            </footer>
        </article>`;
}

export function rodytiFakultetus(sarasas) {
    if (sarasas.length === 0) {
        sarasoKonteineris.innerHTML = '<p>Fakultetų nėra</p>';
    } else {
        sarasoKonteineris.innerHTML = sarasas.map(fakultetoHtml).join('');
    }
}

const krovimoElementas = document.querySelector('#krovimas');
const pranesimoElementas = document.querySelector('#pranesimas');
let pranesimoLaikmatis = null;

export function rodytiKrovima(rodyti) {
    krovimoElementas.hidden = !rodyti;
}

export function rodytiPranesima(tekstas, tipas) {
    clearTimeout(pranesimoLaikmatis);

    pranesimoElementas.textContent = tekstas;
    pranesimoElementas.className = 'pranesimas-' + tipas;
    pranesimoElementas.hidden = false;

    if (tipas === 'sekme') {
        pranesimoLaikmatis = setTimeout(() => {
            pranesimoElementas.hidden = true;
        }, 3000);
    }
}

export function sleptiPranesima() {
    clearTimeout(pranesimoLaikmatis);
    pranesimoElementas.hidden = true;
}

const forma = document.querySelector('#fakulteto-forma');
const klaiduSarasas = document.querySelector('#formos-klaidos');

export function rodytiKlaidas(klaidos) {
    forma.querySelectorAll('.klaidingas').forEach(el => el.classList.remove('klaidingas'));
    klaiduSarasas.innerHTML = '';

    for (const k of klaidos) {
        const kelias = k.laukas ?? k.instancePath + (k.params.missingProperty ? '/' + k.params.missingProperty : '');
        const laukas = forma.querySelector(`[name="${kelias.slice(1).replaceAll('/', '.')}"]`);
        if (laukas?.classList.contains('klaidingas')) continue;
        laukas?.classList.add('klaidingas');

        const li = document.createElement('li');
        li.textContent = `${laukas ? laukas.parentElement.firstChild.textContent.trim() : kelias}: ${k.zinute ?? k.message}`;
        klaiduSarasas.append(li);
    }
    klaiduSarasas.hidden = klaidos.length === 0;
}
