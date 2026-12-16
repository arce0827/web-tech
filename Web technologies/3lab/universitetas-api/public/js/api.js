const BAZE = '/api/fakultetai';

async function uzklausa(url, nustatymai = {}) {
    const response = await fetch(url, nustatymai);

    // 1. jei 204, nėra ką skaityti
    if (response.status === 204) {
        return null;
    }

    const duomenys = await response.json();

    // 2. jei statusas ne 2xx, mesti klaidą su serverio informacija
    if (!response.ok) {
        const klaida = new Error(duomenys.klaida);
        klaida.statusas = response.status;
        klaida.detales = duomenys.detales;
        throw klaida;
    }

    return duomenys;
}

export function gautiFakultetus() {
    return uzklausa(BAZE);
}

export function gautiFakulteta(id) {
    return uzklausa(`${BAZE}/${id}`);
}

export function sukurtiFakulteta(fakultetas) {
    return uzklausa(BAZE, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(fakultetas)
    });
}

export function atnaujintiFakulteta(id, fakultetas) {
    return uzklausa(`${BAZE}/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(fakultetas)
    });
}

export function istrintiFakulteta(id) {
    return uzklausa(`${BAZE}/${id}`, {
        method: 'DELETE'
    });
}