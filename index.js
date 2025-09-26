const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const axios = require('axios');

// Configurações da API da Shopee
const SHOPEE_API_URL = "https://partner.shopeemobile.com/api/v2/item/get_item_base_info";
const APP_ID = "SEU_APP_ID";       // substitua pelo seu AppID
const PARTNER_KEY = "SUA_CHAVE";   // substitua pela sua chave/secret
const PARTNER_ID = "SEU_PARCEIRO"; // se aplicável
const AFFILIATE_LINK = "SEU_LINK_AFILIADO"; // link afiliado

// Inicializa o WhatsApp
const client = new Client({
    authStrategy: new LocalAuth()
});

// Gera QRCode para login
client.on('qr', qr => {
    qrcode.generate(qr, { small: true });
});

// Quando o bot estiver pronto
client.on('ready', () => {
    console.log('✅ Bot conectado ao WhatsApp!');
    // Exemplo: divulgar automaticamente ao iniciar
    divulgarProduto("1489659102", "27930866743", "559999999999"); 
    // id da loja, id do produto, número destino (com DDI + DDD + número)
});

// Função que busca dados do produto na API Shopee
async function getProduto(shopId, itemId) {
    try {
        const res = await axios.post(SHOPEE_API_URL, {
            item_id_list: [itemId],
            shop_id: shopId
        }, {
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${PARTNER_KEY}`
            }
        });

        if (res.data && res.data.response && res.data.response.item_list.length > 0) {
            const produto = res.data.response.item_list[0];
            return {
                titulo: produto.item_name,
                preco: (produto.price/100000).toFixed(2), // Shopee devolve em centavos
                link: `${AFFILIATE_LINK}?shop_id=${shopId}&item_id=${itemId}`
            };
        } else {
            throw new Error("Produto não encontrado.");
        }

    } catch (err) {
        console.error("Erro ao buscar produto:", err.message);
        return null;
    }
}

// Função para montar mensagem e enviar no WhatsApp
async function divulgarProduto(shopId, itemId, numeroDestino) {
    const produto = await getProduto(shopId, itemId);

    if (!produto) return;

    const mensagem = `
📢 *${produto.titulo}*
💰 Preço: R$ ${produto.preco}
🔗 Compre aqui: ${produto.link}
`;

    await client.sendMessage(numeroDestino + "@c.us", mensagem);
    console.log("📨 Produto divulgado para:", numeroDestino);
}

// Inicia o cliente
client.initialize();
