<!--AI-assisteret udvikling af loading-indikator og animation (OpenAI 2026) -->
<template>
    <div class="loading-container" role="status">
        <span class="spinner" aria-hidden="true"></span>
        <p>
            Vi undersøger hvilke opskrifter der passer til dit garn.
            Det kan tage lidt tid.
        </p>

    </div>
</template>

<style scoped>
.loading-container {
    display: flex;
    align-items: center;
    gap: 12px;
    margin: 16px 0;
}

.spinner {
    width: 24px;
    height: 24px;
    flex-shrink: 0;
    border: 3px solid #e0e0e0;
    border-top-color: #555;
    border-radius: 50%;
    animation: spin 1s linear infinite;
}

@keyframes spin {
    from {
        transform: rotate(0deg);
    }
    to {
        transform: rotate(360deg);
    }
}

@media (prefers-reduced-motion: reduce) {
    .spinner {
        animation: none;
    }
}
</style>