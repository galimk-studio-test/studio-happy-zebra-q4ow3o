import './styles.css';

const app = document.querySelector('#app');
if (!app) throw new Error('Widget root is missing');

const heading = document.createElement('h1');
heading.className = 'heading';
heading.textContent = 'Studio Two';

const loadingPanel = document.createElement('div');
loadingPanel.className = 'state-panel loading-panel';
loadingPanel.setAttribute('role', 'status');
loadingPanel.setAttribute('aria-label', 'Loading');
const skeleton = document.createElement('span');
skeleton.className = 'skeleton';
loadingPanel.append(skeleton);

const emptyPanel = document.createElement('div');
emptyPanel.className = 'state-panel message-panel';
const emptyMessage = document.createElement('p');
emptyMessage.textContent = 'Nothing to show yet.';
const restoreButton = document.createElement('button');
restoreButton.type = 'button';
restoreButton.textContent = 'Show heading';
emptyPanel.append(emptyMessage, restoreButton);

const errorPanel = document.createElement('div');
errorPanel.className = 'state-panel message-panel';
errorPanel.setAttribute('role', 'alert');
const errorMessage = document.createElement('p');
errorMessage.textContent = 'The heading could not be displayed.';
const retryButton = document.createElement('button');
retryButton.type = 'button';
retryButton.textContent = 'Try again';
errorPanel.append(errorMessage, retryButton);

const stalePanel = document.createElement('div');
stalePanel.className = 'state-panel message-panel';
const staleMessage = document.createElement('p');
staleMessage.textContent = 'This view may be out of date.';
stalePanel.append(staleMessage);

const dataPanel = document.createElement('div');
dataPanel.className = 'state-panel data-panel';
dataPanel.append(heading);

const body = document.createElement('main');
body.className = 'widget-body';
body.setAttribute('aria-live', 'polite');
body.append(loadingPanel, emptyPanel, errorPanel, stalePanel, dataPanel);
app.replaceChildren(body);

/** @type {Record<'loading' | 'empty' | 'error' | 'stale' | 'data', HTMLElement>} */
const panels = {
    loading: loadingPanel,
    empty: emptyPanel,
    error: errorPanel,
    stale: stalePanel,
    data: dataPanel,
};

/** @param {'loading' | 'empty' | 'error' | 'stale' | 'data'} state */
function showState(state) {
    for (const [name, panel] of Object.entries(panels)) {
        const visible = name === state;
        panel.classList.toggle('is-visible', visible);
        panel.setAttribute('aria-hidden', String(!visible));
    }
}

function applyThemeColor() {
    const color = getComputedStyle(document.documentElement).getPropertyValue('--color-destructive').trim();
    if (color) heading.style.color = color;
}

restoreButton.addEventListener('click', () => showState('data'));
retryButton.addEventListener('click', () => showState('data'));

const colorScheme = window.matchMedia('(prefers-color-scheme: dark)');
colorScheme.addEventListener('change', applyThemeColor);
const themeObserver = new MutationObserver(applyThemeColor);
themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
applyThemeColor();

// This static title has no outbound entity action. Listen for shared instrument context
// so the widget can participate safely in the platform's default FDC3 context flow.
function initFdc3() {
    if (typeof window.fdc3 === 'undefined') return;
    try {
        window.fdc3.addContextListener('fdc3.instrument', (context) => {
            try {
                const ticker = context?.id?.ticker;
                if (typeof ticker !== 'string' || ticker.length === 0) return;
                const normalizedTicker = ticker.slice(0, 64);
                if (heading.dataset.contextTicker === normalizedTicker) return;
                heading.dataset.contextTicker = normalizedTicker;
                heading.setAttribute('aria-description', 'Shared instrument context is available.');
            } catch {
                // Invalid or inaccessible context does not affect this static widget.
            }
        });
    } catch {
        // The widget remains usable when the FDC3 listener cannot be registered.
    }
}

initFdc3();
showState('data');
