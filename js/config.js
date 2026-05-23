const CONFIG = {
    EMISSION_FACTORS: {
        bicicleta: 0,
        carro: 0.12,
        onibus: 0.089,
        caminhao: 0.96
    },
    TRANSPORT_MODE: {
        bicicleta: {
            label: "Bicicleta",
            emoji: "🚲",
            color: "#10b981"
        },
        carro: {
            label: "Carro",
            emoji: "🚗",
            color: "#f59e0b"
        },
        onibus: {
            label: "Ônibus",
            emoji: "🚌",
            color: "#3b82f6"
        },
        caminhao: {
            label: "Caminhão",
            emoji: "🚛",
            color: "#ef4444"
        }
    },
    CARBON_CREDIT: {
        KG_PER_CREDIT: 1000,
        PRICE_MIN_BRL: 50,
        PRICE_MAX_BRL: 150
    },
    populateDatalist: function() {
        if (typeof RoutesDB === 'undefined') {
            console.error('RoutesDB not loaded');
            return;
        }

        const datalist = document.getElementById('lista-cidades');
        if (!datalist) {
            console.error('Datalist element with id "lista-cidades" not found');
            return;
        }

        const cities = RoutesDB.getAllCities();
        datalist.innerHTML = '';

        cities.forEach((city) => {
            const option = document.createElement('option');
            option.value = city;
            datalist.appendChild(option);
        });
    },
    setupDistanceAutofill: function() {
        if (typeof RoutesDB === 'undefined') {
            console.error('RoutesDB not loaded');
            return;
        }

        const origemInput = document.getElementById('origem');
        const destinoInput = document.getElementById('destino');
        const distanciaInput = document.getElementById('distancia');
        const distanciaManualCheckbox = document.getElementById('distancia-manual');
        const helpText = document.querySelector('.calculator__help-text');

        if (!origemInput || !destinoInput || !distanciaInput || !distanciaManualCheckbox || !helpText) {
            console.error('Required elements not found');
            return;
        }

        const updateDistance = () => {
            const origem = origemInput.value.trim();
            const destino = destinoInput.value.trim();

            if (origem && destino) {
                const distance = RoutesDB.findDistance(origem, destino);
                if (distance !== null) {
                    distanciaInput.value = distance;
                    distanciaInput.readOnly = true;
                    helpText.textContent = 'Distância encontrada automaticamente!';
                    helpText.style.color = 'var(--color-info)';
                } else {
                    distanciaInput.value = '';
                    distanciaInput.readOnly = true;
                    helpText.textContent = 'Rota não encontrada. Marque "Inserir distância manualmente" para inserir.';
                    helpText.style.color = 'var(--color-warning)';
                }
            }
        };

        origemInput.addEventListener('change', updateDistance);
        destinoInput.addEventListener('change', updateDistance);

        // Limpa o valor quando o usuário clica próximo à seta (lado direito do input)
        const clearIfArrowClick = (inputEl) => (e) => {
            try {
                const rect = inputEl.getBoundingClientRect();
                const clickX = e.clientX || (e.touches && e.touches[0] && e.touches[0].clientX) || 0;
                // Se o clique ocorrer nos últimos 30px do input (onde a seta aparece), limpa o valor
                if (clickX >= rect.right - 30) {
                    inputEl.value = '';
                    distanciaInput.value = '';
                    helpText.textContent = 'Escolha origem e destino.';
                    helpText.style.color = 'var(--color-text-light)';
                }
            } catch (err) {
                // silencioso
            }
        };

        origemInput.addEventListener('mousedown', clearIfArrowClick(origemInput));
        destinoInput.addEventListener('mousedown', clearIfArrowClick(destinoInput));
        origemInput.addEventListener('touchstart', clearIfArrowClick(origemInput));
        destinoInput.addEventListener('touchstart', clearIfArrowClick(destinoInput));

        distanciaManualCheckbox.addEventListener('change', function() {
            if (this.checked) {
                distanciaInput.readOnly = false;
                distanciaInput.value = '';
                helpText.textContent = 'Insira a distância manualmente.';
                helpText.style.color = 'var(--color-text-light)';
            } else {
                updateDistance();
            }
        });
    }
};

if (typeof window !== 'undefined') {
    window.CONFIG = CONFIG;
}
