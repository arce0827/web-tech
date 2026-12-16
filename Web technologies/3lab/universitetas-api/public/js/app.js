import * as api from './api.js';
import { rodytiFakultetus, rodytiKrovima, rodytiPranesima, sleptiPranesima, rodytiKlaidas } from './ui.js';

const forma = document.querySelector('#fakulteto-forma');
const antraste = document.querySelector('#formos-antraste');
let redaguojamas = null;

async function vykdyti(veiksmas) {
    sleptiPranesima();
    rodytiKrovima(true);
    try {
        await veiksmas();
    } catch (e) {
        if (e.detales) {
            rodytiKlaidas(e.detales);
        }
        rodytiPranesima(e.statusas ? e.message : 'Nepavyko prisijungti prie serverio', 'klaida');
    } finally {
        rodytiKrovima(false);
    }
}

async function uzkrautiSarasa() {
    rodytiFakultetus(await api.gautiFakultetus());
}

function gauti(objektas, kelias) {
    return kelias.split('.').reduce((o, raktas) => o?.[raktas], objektas);
}

function nustatyti(objektas, kelias, reiksme) {
    const raktai = kelias.split('.');
    const paskutinis = raktai.pop();
    let o = objektas;
    raktai.forEach((raktas, i) => {
        o = o[raktas] ??= isNaN(raktai[i + 1] ?? paskutinis) ? {} : [];
    });
    o[paskutinis] = reiksme;
}

function surinktiDuomenis() {
    const duomenys = structuredClone(redaguojamas ?? {});
    for (const el of forma.elements) {
        if (el.name) {
            const v = el.value.trim();
            nustatyti(duomenys, el.name, el.type === 'number' && v !== '' ? Number(v) : v);
        }
    }
    const erasmus = duomenys.programa[0].erasmus_partneris;
    if (!erasmus.salis && !erasmus.erasmus_universitetas) {
        delete duomenys.programa[0].erasmus_partneris;
    }
    return duomenys;
}

function uzpildytiForma(fakultetas) {
    redaguojamas = fakultetas;
    for (const el of forma.elements) {
        if (el.name) {
            el.value = gauti(fakultetas, el.name) ?? '';
        }
    }
    antraste.textContent = 'Redaguojamas: ' + fakultetas.fakulteto_pavadinimas;
}

forma.addEventListener('submit', e => {
    e.preventDefault();
    const trukstami = [...forma.querySelectorAll('[required]')]
        .filter(el => !el.value.trim())
        .map(el => ({ laukas: '/' + el.name.replaceAll('.', '/'), zinute: 'privalomas laukas' }));
    rodytiKlaidas(trukstami);
    if (trukstami.length > 0) {
        rodytiPranesima('Užpildykite privalomus laukus', 'klaida');
        return;
    }

    vykdyti(async () => {
        const duomenys = surinktiDuomenis();
        if (redaguojamas) {
            await api.atnaujintiFakulteta(redaguojamas.id, duomenys);
        } else {
            await api.sukurtiFakulteta(duomenys);
        }
        forma.reset();
        await uzkrautiSarasa();
        rodytiPranesima('Fakultetas išsaugotas', 'sekme');
    });
});

forma.addEventListener('reset', () => {
    redaguojamas = null;
    antraste.textContent = 'Naujas fakultetas';
    rodytiKlaidas([]);
});

forma.addEventListener('input', e => e.target.classList.remove('klaidingas'));

document.querySelector('#fakultetai').addEventListener('click', e => {
    const id = Number(e.target.dataset.id);
    if (e.target.matches('.redaguoti')) {
        vykdyti(async () => uzpildytiForma(await api.gautiFakulteta(id)));
    }
    if (e.target.matches('.istrinti') && confirm('Ar tikrai norite ištrinti šį fakultetą?')) {
        vykdyti(async () => {
            await api.istrintiFakulteta(id);
            await uzkrautiSarasa();
            rodytiPranesima('Fakultetas ištrintas', 'sekme');
        });
    }
});

vykdyti(uzkrautiSarasa);
