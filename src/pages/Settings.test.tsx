import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from '../context/ThemeContext';
import Settings from './Settings';

function renderSettings() {
    return render(<ThemeProvider><Settings /></ThemeProvider>);
}

function suggestionsToggle() {
    return screen.getByRole('checkbox', { name: 'Country suggestions' });
}

test('country suggestions start off and save independently of the theme', () => {
    const settings = renderSettings();
    expect(suggestionsToggle()).not.toBeChecked();
    userEvent.click(suggestionsToggle());
    expect(suggestionsToggle()).toBeChecked();
    settings.unmount();

    renderSettings();
    expect(suggestionsToggle()).toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'Dark theme' })).not.toBeChecked();
    userEvent.click(suggestionsToggle());
    expect(suggestionsToggle()).not.toBeChecked();
});

test('the preference still takes effect when the browser denies storage writes', () => {
    renderSettings();
    const setItem = jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new DOMException('Storage denied', 'SecurityError');
    });
    try {
        userEvent.click(suggestionsToggle());
        expect(suggestionsToggle()).toBeChecked();
    } finally {
        setItem.mockRestore();
    }
    userEvent.click(suggestionsToggle());
});
