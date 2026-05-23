(function() {
    const App = {
        init: function() {
            console.log('Calculadora Inicializada!');
            if (typeof CONFIG === 'undefined' || typeof UI === 'undefined' || typeof Calculator === 'undefined') {
                console.error('CONFIG, UI ou Calculator não estão disponíveis.');
                return;
            }

            CONFIG.populateDatalist();
            CONFIG.setupDistanceAutofill();

            const calculatorForm = document.getElementById('calculator-form');
            if (!calculatorForm) {
                console.error('Formulário calculator-form não encontrado.');
                return;
            }

            calculatorForm.addEventListener('submit', this.handleFormSubmit.bind(this));
        },

        handleFormSubmit: function(event) {
            event.preventDefault();

            const originInput = document.getElementById('origem');
            const destinationInput = document.getElementById('destino');
            const distanceInput = document.getElementById('distancia');
            const selectedTransportInput = document.querySelector('input[name="transporte"]:checked');
            const submitButton = event.submitter || document.querySelector('#calculator-form button[type="submit"]');

            const origem = originInput ? originInput.value.trim() : '';
            const destino = destinationInput ? destinationInput.value.trim() : '';
            const distanciaKm = distanceInput ? parseFloat(distanceInput.value.replace(',', '.')) : 0;
            const transporteSelecionado = selectedTransportInput ? selectedTransportInput.value : '';

            if (!origem || !destino || !distanciaKm || distanciaKm <= 0 || !transporteSelecionado) {
                UI.showToast('Por favor, preencha origem, destino e distância válida.', 'error');
                return;
            }

            if (submitButton) {
                submitButton.disabled = true;
            }

            UI.hideElement('resultados');
            UI.hideElement('comparação');
            UI.hideElement('creditos-carbono');

            setTimeout(() => {
                try {
                    const emission = Calculator.CalculateEmission(distanciaKm, transporteSelecionado);
                    const carBaselineEmission = Calculator.CalculateEmission(distanciaKm, 'carro');
                    const savings = {
                        savedKg: Math.max(0, Math.round((carBaselineEmission - emission) * 100) / 100),
                        percentageSaved: carBaselineEmission > 0 ? Math.round(((carBaselineEmission - emission) / carBaselineEmission) * 10000) / 100 : 0
                    };

                    const comparisonModes = Calculator.calculateAllModes(distanciaKm);

                    const credits = Math.ceil(emission / CONFIG.CARBON_CREDIT.KG_PER_CREDIT);
                    const priceAverage = (CONFIG.CARBON_CREDIT.PRICE_MIN_BRL + CONFIG.CARBON_CREDIT.PRICE_MAX_BRL) / 2;
                    const priceData = {
                        credits: credits,
                        averagePrice: priceAverage,
                        minPrice: CONFIG.CARBON_CREDIT.PRICE_MIN_BRL,
                        maxPrice: CONFIG.CARBON_CREDIT.PRICE_MAX_BRL
                    };

                    const resultsData = {
                        origem: origem,
                        destino: destino,
                        distanciaKm: distanciaKm,
                        emission: emission,
                        mode: transporteSelecionado,
                        savings: savings
                    };

                    const resultsContainer = document.getElementById('resultados-content');
                    const comparisonContainer = document.getElementById('comparacao-content');
                    const creditsContainer = document.getElementById('creditos-carbono-content');

                    if (resultsContainer) {
                        resultsContainer.innerHTML = UI.renderResults(resultsData);
                    }

                    if (comparisonContainer) {
                        comparisonContainer.innerHTML = UI.renderComparison(comparisonModes, transporteSelecionado);
                    }

                    if (creditsContainer) {
                        creditsContainer.innerHTML = UI.renderCarbonCredits(priceData);
                    }

                    UI.showElement('resultados');
                    UI.showElement('comparação');
                    UI.showElement('creditos-carbono');
                    UI.scrollToElement('resultados');
                } catch (error) {
                    console.error('Erro ao processar o cálculo:', error);
                    UI.showToast('Ocorreu um erro ao calcular os resultados. Tente novamente.', 'error');
                } finally {
                    if (submitButton) {
                        submitButton.disabled = false;
                    }
                }
            }, 1500);
        }
    };

    document.addEventListener('DOMContentLoaded', () => {
        App.init();
    });
})();
