const Calculator = {
    CalculateEmission: function(distance, transportMode) {
        if (typeof CONFIG === 'undefined') {
            console.error('CONFIG not loaded');
            return null;
        }

        const factor = CONFIG.EMISSION_FACTORS[transportMode];
        if (factor === undefined) {
            console.error('Invalid transport mode:', transportMode);
            return null;
        }

        const result = distance * factor;
        return Math.round(result * 100) / 100; // Round to 2 decimal places
    },

    calculateAllModes: function(distanceKm) {
        if (typeof CONFIG === 'undefined') {
            console.error('CONFIG not loaded');
            return [];
        }

        const results = [];
        const carEmission = this.CalculateEmission(distanceKm, 'carro');

        for (const mode in CONFIG.EMISSION_FACTORS) {
            const emission = this.CalculateEmission(distanceKm, mode);
            const percentageVsCar = carEmission > 0 ? ((emission - carEmission) / carEmission) * 100 : 0;

            results.push({
                mode: mode,
                emission: emission,
                percentageVsCar: Math.round(percentageVsCar * 100) / 100, // Round to 2 decimal places
                label: CONFIG.TRANSPORT_MODE[mode].label,
                emoji: CONFIG.TRANSPORT_MODE[mode].emoji,
                color: CONFIG.TRANSPORT_MODE[mode].color
            });
        }

        // Sort by emission (lowest first)
        results.sort((a, b) => a.emission - b.emission);

        return results;
    },

    calculateSavings: function(emission, baselineEmission) {
        const savedKg = Math.round((baselineEmission - emission) * 100) / 100;
        const percentageSaved = baselineEmission > 0 ? Math.round((savedKg / baselineEmission) * 10000) / 100 : 0;
        return {
            savedKg: savedKg,
            percentageSaved: percentageSaved
        };
    }
};

if (typeof window !== 'undefined') {
    window.Calculator = Calculator;
}