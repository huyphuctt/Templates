import React from 'react';
export const GlobalContext = React.createContext(null);

export function GlobalProvider({ children }) {
    const [state, setState] = React.useState({});

    const updateState = (newState) => {
        setState((prevState) => ({ ...prevState, ...newState }));
    };

    return (
        <GlobalContext.Provider value={{ state, updateState }}>
            {children}
        </GlobalContext.Provider>
    );
}

