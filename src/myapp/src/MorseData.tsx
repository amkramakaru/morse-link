// 左の子 = ・
// 右の子 = ー
// の二分木

const morseHeap: (string | null)[] = [
    null,

    "E", // 1  ・
    "T", // 2  ー

    "I", // 3  ・・
    "A", // 4  ・ー
    "N", // 5  ー・
    "M", // 6  ーー

    "S", // 7  ・・・
    "U", // 8  ・・ー
    "R", // 9  ・ー・
    "W", // 10 ・ーー
    "D", // 11 ー・・
    "K", // 12 ー・ー
    "G", // 13 ーー・
    "O", // 14 ーーー

    "H", // 15 ・・・・
    null, // 16
    "V", // 17 ・・・ー
    "F", // 18 ・・ー・
    null, // 19
    null, // 20
    "L", // 21 ・ー・・
    null, // 22
    "P", // 23 ・ーー・
    "J", // 24 ・ーーー
    "B", // 25 ー・・・
    "X", // 26 ー・・ー
    "C", // 27 ー・ー・
    "Y", // 28 ー・ーー
    "Z", // 29 ーー・・
    "Q", // 30 ーー・ー

    // 数字
    "5", // 31 ・・・・・
    "4", // 32 ・・・・ー
    null, // 33
    "3", // 34 ・・・ーー
    null, // 35
    null, // 36
    null, // 37
    "2", // 38 ・・ーーー
    null, // 39
    null, // 40
    null, // 41
    null, // 42
    null, // 43
    null, // 44
    null, // 45
    "1", // 46 ・ーーーー
    "6", // 47 ー・・・・
    null, // 48
    null, // 49
    null, // 50
    null, // 51
    null, // 52
    null, // 53
    "7", // 54 ーー・・・
    null, // 55
    null, // 56
    null, // 57
    "8", // 58 ーーー・・
    null, // 59
    null, // 60
    null, // 61
    "9", // 62 ーーーー・
    "0", // 63 ーーーーー
];


// タイミング
// ・ = 1単位 : ー = 3単位
// 信号間 = 1単位 : 文字間 = 3単位 : 単語間 = 7(3*2+1)単位

export const MORSE_TIMING = {
    DOT: 1,
    DASH: 2.5,
    SIGNAL_GAP: 1,
    CHARACTER_GAP: 3,
    WORD_GAP: 1,
} as const;

export type MorseNode = {
    char: string | null;
    left: MorseNode | null;
    right: MorseNode | null;
};

function buildNode(index: number): MorseNode | null {
    if (index >= morseHeap.length) {
        return null;
    }

    const node: MorseNode = { char: morseHeap[index], left: null, right: null };
    node.left = buildNode(index * 2 + 1);
    node.right = buildNode(index * 2 + 2);
    return node;
}
export const morseRoot = buildNode(0);


//エンコード
export function encodeMorse(text: string): string {
    const result: string[] = [];

    for (const char of text.toUpperCase()) {
        if (char === " ") {
            if (result.length > 0 && result[result.length - 1] !== "/") {
                result.push("/");
            }
            continue;
        }

        const index = morseHeap.indexOf(char);
        if (index === -1) {
            continue;
        }

        let current = index;
        let code = "";

        while (current > 0) {
            const parent = Math.floor((current - 1) / 2);

            if (current === parent * 2 + 1) {
                code = "・" + code;
            }
            else {
                code = "ー" + code;
            }
            current = parent;
        }
        result.push(code);
    }
    return result.join(" ");
}

//デコード
export function decodeMorse(morse: string): string {
    if (!morse.trim()) {
        return "";
    }

    const codes = morse.trim().split(/\s+/);
    const result: string[] = [];

    for (const code of codes) {
        if (code === "/") {
            if (result.length > 0 && result[result.length - 1] !== " ") {
                result.push(" ");
            }

            continue;
        }

        let node = morseRoot;

        if (!node) {
            result.push("?");
            continue;
        }

        for (const symbol of code) {
            if (symbol === "・") node = node.left;
            else if (symbol === "ー") node = node.right;
            else { node = null; break; }

            if (!node) break;
        }

        if (node?.char) {
            result.push(node.char);
        }
        else {
            result.push("?");
        }
    }

    return result.join("");
}



// 通信制御機能（実装予定だったもの）

// export const MORSE_CONTROL = {
//     START: "ー・－・－",
//     END: "・・・－・－",
//     ERROR: "・・・・・・・・",
// } as const;

// export function isStartSignal(value: string): boolean {
//     return value === MORSE_CONTROL.START;
// }

// export function isEndSignal(value: string): boolean {
//     return value === MORSE_CONTROL.END;
// }

// export function isErrorSignal(value: string): boolean {
//     return value === MORSE_CONTROL.ERROR;
// }
