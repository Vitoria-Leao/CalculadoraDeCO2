(function(){
    const $ = selector => document.querySelector(selector);

    const UI = {
        create: function(tag, attrs = {}, children = []){
            const el = document.createElement(tag);
            for (const k in attrs){
                if (k === 'class') el.className = attrs[k];
                else if (k === 'style') el.style.cssText = attrs[k];
                else if (k === 'dataset') {
                    for (const d in attrs.dataset) el.dataset[d] = attrs.dataset[d];
                } else if (k.startsWith('on') && typeof attrs[k] === 'function') {
                    el.addEventListener(k.substring(2), attrs[k]);
                } else {
                    el.setAttribute(k, attrs[k]);
                }
            }
            (Array.isArray(children) ? children : [children]).forEach(child => {
                if (child == null) return;
                if (typeof child === 'string' || typeof child === 'number') el.appendChild(document.createTextNode(String(child)));
                else el.appendChild(child);
            });
            return el;
        },

        qs: function(selectorOrId){
            if (!selectorOrId) return null;
            if (typeof selectorOrId === 'string') return document.getElementById(selectorOrId) || document.querySelector(selectorOrId);
            return selectorOrId;
        },

        clear: function(el){
            const node = this.qs(el);
            if (!node) return;
            while (node.firstChild) node.removeChild(node.firstChild);
        },

        setText: function(el, text){
            const node = this.qs(el);
            if (!node) return;
            node.textContent = text;
        },

        renderOptions: function(datalistId, items){
            const dl = this.qs(datalistId);
            if (!dl) return;
            this.clear(dl);
            items.forEach(val => {
                const opt = document.createElement('option');
                opt.value = val;
                dl.appendChild(opt);
            });
        },

        showToast: (function(){
            let container = null;
            function ensureContainer(){
                if (container) return container;
                container = document.getElementById('ui-toast-container');
                if (!container){
                    container = document.createElement('div');
                    container.id = 'ui-toast-container';
                    container.style.position = 'fixed';
                    container.style.right = '16px';
                    container.style.bottom = '16px';
                    container.style.zIndex = 9999;
                    container.style.display = 'flex';
                    container.style.flexDirection = 'column';
                    container.style.gap = '8px';
                    document.body.appendChild(container);
                }
                return container;
            }
            return function(message, type = 'info', timeout = 3000){
                const cont = ensureContainer();
                const toast = document.createElement('div');
                toast.textContent = message;
                toast.style.padding = '10px 14px';
                toast.style.borderRadius = '8px';
                toast.style.boxShadow = '0 4px 12px rgba(0,0,0,0.12)';
                toast.style.color = '#fff';
                toast.style.fontWeight = '600';
                toast.style.minWidth = '160px';
                switch(type){
                    case 'error': toast.style.background = 'var(--color-danger, #ef4444)'; break;
                    case 'warn': toast.style.background = 'var(--color-warning, #f59e0b)'; break;
                    case 'success': toast.style.background = 'var(--color-secondary, #059669)'; break;
                    default: toast.style.background = 'rgba(0,0,0,0.7)';
                }
                cont.appendChild(toast);
                setTimeout(()=>{
                    toast.style.opacity = '0';
                    toast.style.transform = 'translateY(8px)';
                    setTimeout(()=>{ try{ cont.removeChild(toast);}catch(e){} }, 300);
                }, timeout);
                return toast;
            };
        })(),

        formatNumber: function(number, decimals = 2){
            if (number == null || isNaN(number)) return '';
            // Use toFixed for decimals then format with pt-BR locale
            const fixed = Number(number).toFixed(decimals);
            try {
                return Number(fixed).toLocaleString('pt-BR', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
            } catch (e) {
                // Fallback: use regex to add thousand separators
                const parts = fixed.split('.');
                parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
                return parts.join(',');
            }
        },

        formatCurrency: function(value){
            if (value == null || isNaN(value)) return '';
            return Number(value).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
        },

        showElement: function(elementId){
            const el = this.qs(elementId);
            if (!el) return;
            el.classList.remove('hidden');
        },

        hideElement: function(elementId){
            const el = this.qs(elementId);
            if (!el) return;
            el.classList.add('hidden');
        },

        scrollToElement: function(elementId){
            const el = this.qs(elementId);
            if (!el) return;
            el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
        },

        renderResults: function(data){
            if (!data) return '';
            const modeKey = data.mode || data.transporte || data.transportMode || '';
            const modeMeta = (typeof CONFIG !== 'undefined' && CONFIG.TRANSPORT_MODE && CONFIG.TRANSPORT_MODE[modeKey]) ? CONFIG.TRANSPORT_MODE[modeKey] : { label: modeKey, emoji: '', color: 'var(--color-primary)'};
            const origem = data.origem || data.origin || '';
            const destino = data.destino || data.destination || '';
            const distance = (data.distanciaKm || data.distanceKm || data.distance || 0);
            const emission = (data.emission !== undefined) ? data.emission : (typeof Calculator !== 'undefined' && modeKey ? Calculator.CalculateEmission(distance, modeKey) : 0);
            const savings = data.savings || data.savingsData || null;

            const routeCard = `
                <div class="results_card results_card--route">
                    <div class="results_card__title">Rota</div>
                    <div class="results_card__content results_card__route">${origem} → ${destino}</div>
                </div>`;

            const distanceCard = `
                <div class="results_card results_card--distance">
                    <div class="results_card__title">Distância</div>
                    <div class="results_card__content results_card__value">${this.formatNumber(distance, 2)} km</div>
                </div>`;

            const emissionCard = `
                <div class="results_card results_card--emission">
                    <div class="results_card__title">Emissões</div>
                    <div class="results_card__content results_card__value">🌿 ${this.formatNumber(emission, 2)} kg CO2</div>
                </div>`;

            const transportCard = `
                <div class="results_card results_card--transport" style="border-color: ${modeMeta.color}">
                    <div class="results_card__title">Transporte</div>
                    <div class="results_card__content results_card__transport">
                        <div class="results_card__transport-icon">${modeMeta.emoji}</div>
                        <div class="results_card__transport-name">${modeMeta.label}</div>
                    </div>
                </div>`;

            let savingsCard = '';
            if (modeKey !== 'carro' && savings && (savings.savedKg !== undefined || savings.saved !== undefined)){
                const savedKg = (savings.savedKg !== undefined) ? savings.savedKg : savings.saved;
                const pct = (savings.percentageSaved !== undefined) ? savings.percentageSaved : savings.pct;
                savingsCard = `
                    <div class="results_card results_card--savings">
                        <div class="results_card__title">Economia</div>
                        <div class="results_card__content results_card__value">${this.formatNumber(savedKg,2)} kg — ${this.formatNumber(pct,2)}%</div>
                    </div>`;
            }

            const html = `
                <div class="results">
                    ${routeCard}
                    ${distanceCard}
                    ${emissionCard}
                    ${transportCard}
                    ${savingsCard}
                </div>`;

            return html;
        },

        renderComparison: function(modesArray, selectedMode){
            if (!modesArray || !Array.isArray(modesArray)) return '';
            const maxEmission = Math.max(...modesArray.map(m => m.emission || 0), 0.1);
            
            const items = modesArray.map(mode => {
                const isSelected = mode.mode === selectedMode;
                const progressPercent = (mode.emission / maxEmission) * 100;
                const selectedBadge = isSelected ? '<span class="comparison__item__badge">Selecionado</span>' : '';
                
                return `
                    <div class="comparison__item ${isSelected ? 'comparison__item--selected' : ''}">
                        <div class="comparison__item__header">
                            <div class="comparison__item__header-left">
                                <span class="comparison__item__icon">${mode.emoji}</span>
                                <span class="comparison__item__label">${mode.label}</span>
                            </div>
                            ${selectedBadge}
                        </div>
                        <div class="comparison__item__stats">
                            <span class="comparison__item__emission">${this.formatNumber(mode.emission, 2)} kg CO2</span>
                            <span class="comparison__item__vs-car">${mode.percentageVsCar >= 0 ? '+' : ''}${this.formatNumber(mode.percentageVsCar, 1)}% vs Carro</span>
                        </div>
                        <div class="comparison__item__progress-bar">
                            <div class="comparison__item__progress-fill" style="width: ${progressPercent}%"></div>
                        </div>
                    </div>`;
            }).join('');

            return `<div class="comparison">${items}</div>`;
        },

        renderCarbonCredits: function(creditsData){
            if (!creditsData) return '';
            const credits = creditsData.credits || creditsData.numberOfCredits || 0;
            const avgPrice = creditsData.averagePrice || creditsData.priceAvg || 0;
            const minPrice = creditsData.minPrice || creditsData.priceMin || 0;
            const maxPrice = creditsData.maxPrice || creditsData.priceMax || 0;

            const creditsCard = `
                <div class="carbon-credits__card carbon-credits__card--credits">
                    <div class="carbon-credits__card__title">Créditos Necessários</div>
                    <div class="carbon-credits__card__value">${credits}</div>
                    <div class="carbon-credits__card__helper">1 crédito = 1.000 kg de CO2</div>
                </div>`;

            const priceScale = `
                <div class="carbon-credits__price-scale">
                    <div class="carbon-credits__price-scale__label">Mínimo: ${this.formatCurrency(minPrice)}</div>
                    <div class="carbon-credits__price-scale__bar">
                        <div class="carbon-credits__price-scale__marker" style="left: 0%"></div>
                        <div class="carbon-credits__price-scale__marker" style="left: 50%"></div>
                        <div class="carbon-credits__price-scale__marker" style="left: 100%"></div>
                    </div>
                    <div class="carbon-credits__price-scale__label">Máximo: ${this.formatCurrency(maxPrice)}</div>
                </div>`;

            const priceCard = `
                <div class="carbon-credits__card carbon-credits__card--price">
                    <div class="carbon-credits__card__title">Preço Médio Estimado</div>
                    <div class="carbon-credits__card__value">${this.formatCurrency(avgPrice * credits)}</div>
                    ${priceScale}
                </div>`;

            return `
                <div class="carbon-credits">
                    <div class="carbon-credits__grid">
                        ${creditsCard}
                        ${priceCard}
                    </div>
                </div>`;
        },

        setLoading: function(elOrId, show = true){
            const node = this.qs(elOrId);
            if (!node) return;
            if (show){
                node.setAttribute('aria-busy','true');
                node.classList.add('is-loading');
            } else {
                node.removeAttribute('aria-busy');
                node.classList.remove('is-loading');
            }
        }
    };

    if (typeof window !== 'undefined') window.UI = UI;
})();
