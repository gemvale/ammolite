const isEnglishLetter = (char?: string): boolean => {
    if (char === void 0 || char === "") return false;

    return /^[A-Za-z]/.test(char);
};

export { isEnglishLetter };
