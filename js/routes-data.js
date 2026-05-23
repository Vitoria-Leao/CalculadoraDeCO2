const RoutesDB = {
    routes: [
        { origem: "Brasília, DF", destino: "Rio de Janeiro, RJ", distanciaKm: 1144 },
        { origem: "Brasília, DF", destino: "São Paulo, SP", distanciaKm: 1019 },
        { origem: "Brasília, DF", destino: "Salvador, BA", distanciaKm: 1450 },
        { origem: "Brasília, DF", destino: "Fortaleza, CE", distanciaKm: 2071 },
        { origem: "Brasília, DF", destino: "Belém, PA", distanciaKm: 2334 },
        { origem: "Brasília, DF", destino: "Porto Alegre, RS", distanciaKm: 1726 },
        { origem: "Brasília, DF", destino: "Manaus, AM", distanciaKm: 3281 },
        { origem: "Brasília, DF", destino: "Curitiba, PR", distanciaKm: 1140 },
        { origem: "Brasília, DF", destino: "Recife, PE", distanciaKm: 1979 },
        { origem: "Brasília, DF", destino: "Goiânia, GO", distanciaKm: 209 },
        { origem: "São Paulo, SP", destino: "Rio de Janeiro, RJ", distanciaKm: 429 },
        { origem: "São Paulo, SP", destino: "Belo Horizonte, MG", distanciaKm: 586 },
        { origem: "São Paulo, SP", destino: "Curitiba, PR", distanciaKm: 408 },
        { origem: "São Paulo, SP", destino: "Florianópolis, SC", distanciaKm: 695 },
        { origem: "São Paulo, SP", destino: "Vitória, ES", distanciaKm: 574 },
        { origem: "Rio de Janeiro, RJ", destino: "Belo Horizonte, MG", distanciaKm: 434 },
        { origem: "Rio de Janeiro, RJ", destino: "Salvador, BA", distanciaKm: 1560 },
        { origem: "Recife, PE", destino: "Salvador, BA", distanciaKm: 809 },
        { origem: "Recife, PE", destino: "Fortaleza, CE", distanciaKm: 820 },
        { origem: "Recife, PE", destino: "João Pessoa, PB", distanciaKm: 120 },
        { origem: "Fortaleza, CE", destino: "Natal, RN", distanciaKm: 542 },
        { origem: "Fortaleza, CE", destino: "Teresina, PI", distanciaKm: 972 },
        { origem: "Belém, PA", destino: "Manaus, AM", distanciaKm: 1546 },
        { origem: "Belém, PA", destino: "São Luís, MA", distanciaKm: 976 },
        { origem: "Porto Alegre, RS", destino: "Curitiba, PR", distanciaKm: 706 },
        { origem: "Porto Alegre, RS", destino: "Florianópolis, SC", distanciaKm: 450 },
        { origem: "Porto Alegre, RS", destino: "Campo Grande, MS", distanciaKm: 1377 },
        { origem: "Curitiba, PR", destino: "Campo Grande, MS", distanciaKm: 947 },
        { origem: "Salvador, BA", destino: "Ilhéus, BA", distanciaKm: 287 },
        { origem: "Belo Horizonte, MG", destino: "Vitória, ES", distanciaKm: 520 },
        { origem: "Goiânia, GO", destino: "Campo Grande, MS", distanciaKm: 719 },
        { origem: "Manaus, AM", destino: "Boa Vista, RR", distanciaKm: 743 },
        { origem: "Belém, PA", destino: "Macapá, AP", distanciaKm: 582 },
        { origem: "São Luís, MA", destino: "Teresina, PI", distanciaKm: 432 },
        { origem: "Porto Velho, RO", destino: "Rio Branco, AC", distanciaKm: 503 },
        { origem: "Macapá, AP", destino: "Belém, PA", distanciaKm: 582 },
        { origem: "Cuiabá, MT", destino: "Campo Grande, MS", distanciaKm: 838 },
        { origem: "Cuiabá, MT", destino: "Brasília, DF", distanciaKm: 1423 },
        { origem: "Palmas, TO", destino: "Goiânia, GO", distanciaKm: 780 },
        { origem: "Boa Vista, RR", destino: "Manaus, AM", distanciaKm: 743 }
    ],
    getAllCities: function() {
        return Array.from(
            new Set(
                this.routes.reduce((cities, route) => {
                    cities.push(route.origem, route.destino);
                    return cities;
                }, [])
            )
        ).sort((a, b) => a.localeCompare(b, 'pt-BR'));
    },
    findDistance: function(origem, destino) {
        if (!origem || !destino) {
            return null;
        }

        const normalize = (value) => value.toString().trim().toLowerCase();
        const origemNormalized = normalize(origem);
        const destinoNormalized = normalize(destino);

        const route = this.routes.find((route) => {
            const routeOrigem = normalize(route.origem);
            const routeDestino = normalize(route.destino);
            return (
                (routeOrigem === origemNormalized && routeDestino === destinoNormalized) ||
                (routeOrigem === destinoNormalized && routeDestino === origemNormalized)
            );
        });

        return route ? route.distanciaKm : null;
    }
};

if (typeof window !== 'undefined') {
    window.RoutesDB = RoutesDB;
}
