const jwt = require('jsonwebtoken');

// Chave configurada no teu ficheiro .env
const SECRET_KEY = 'secret2';

// O payload contém o 'sub' (ID do autor) que o teu controller exige.
// Usei um ID de exemplo no formato do MongoDB (24 caracteres hexadecimais).
const payload = {
    sub: "65f8a1b2c3d4e5f6a7b8c9d0", 
    name: "Jose Machado",
    title: "Documento de Teste",
    kind: "richtext",
    format: "tiptap"
};

/**
 * Gerar o token assinado com a secret correta.
 * Definimos uma expiração de 24 horas para garantir que não expire durante os teus testes.
 */
const token = jwt.sign(payload, SECRET_KEY, { expiresIn: '24h' });

console.log("\n==================== NOVO TOKEN GERADO ====================\n");
console.log(token);
console.log("\n===========================================================\n");
console.log("INSTRUÇÕES PARA O POSTMAN:");
console.log("1. Copia o código acima.");
console.log("2. No Postman, vai à aba 'Authorization'.");
console.log("3. Escolhe 'Bearer Token'.");
console.log("4. Cola o código no campo 'Token'.");
console.log("5. No 'Body', envia o JSON com title, kind, format e content.");