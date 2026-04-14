// mock-server.js - Serveur local de remplacement (MongoDB Atlas indisponible)
// Sert des données statiques + envoi d'email de confirmation via Gmail

const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const nodemailer = require('nodemailer');

const app = express();
const PORT = 3000;

// Configuration email Gmail
let emailTransporter = null;

async function initEmailTransporter() {
  try {
    emailTransporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: 'ace001017@gmail.com',
        pass: 'ycnnruyhdndfkiaq'
      }
    });
    await emailTransporter.verify();
    console.log('Email SMTP configuré');
  } catch (error) {
    console.error('Erreur config email:', error.message);
    emailTransporter = null;
  }
}

// Envoi d'email de confirmation après une commande
async function sendConfirmationEmail(contact, products, orderId) {
  if (!emailTransporter) return null;

  const totalPrice = products.reduce((sum, p) => sum + (p.price || 0), 0);
  const formattedTotal = (totalPrice / 100).toFixed(2).replace('.', ',') + ' €';

  const productRows = products.map(p => {
    const unitPrice = (p.price / 100).toFixed(2).replace('.', ',') + ' €';
    return `
      <tr>
        <td style="padding: 14px 0; border-bottom: 1px solid #eee; color: #1A1A1A; font-size: 14px;">${p.name}</td>
        <td style="padding: 14px 0; border-bottom: 1px solid #eee; text-align: right; color: #C8A951; font-weight: 700; font-size: 14px;">${unitPrice}</td>
      </tr>`;
  }).join('');

  const htmlContent = `
  <!DOCTYPE html>
  <html>
  <head><meta charset="UTF-8"></head>
  <body style="margin:0; padding:0; background-color:#f5f5f5; font-family: 'Segoe UI', Arial, sans-serif;">
    <div style="max-width:600px; margin:40px auto; background:#ffffff; overflow:hidden;">

      <div style="background:#0A0A0A; padding: 40px 30px; text-align: center;">
        <p style="color: #C8A951; margin: 0; font-size: 11px; letter-spacing: 4px; text-transform: uppercase;">Orinoco</p>
        <h1 style="color: #ffffff; margin: 12px 0 0; font-size: 22px; font-weight: 300; letter-spacing: 1px;">Confirmation de commande</h1>
      </div>

      <div style="padding: 40px 30px;">
        <p style="color: #1A1A1A; margin: 0 0 6px; font-size: 18px; font-weight: 300;">Bonjour ${contact.firstName} ${contact.lastName},</p>
        <p style="color: #777; line-height: 1.7; margin: 0 0 30px; font-size: 14px;">
          Merci pour votre commande. Votre achat a bien été enregistré.
        </p>

        <div style="border: 1px solid #eee; padding: 20px; margin-bottom: 30px;">
          <p style="margin: 0; color: #999; font-size: 10px; letter-spacing: 2px; text-transform: uppercase;">Numéro de commande</p>
          <p style="margin: 6px 0 0; color: #1A1A1A; font-size: 16px; font-weight: 600; word-break: break-all;">${orderId}</p>
        </div>

        <p style="margin: 0 0 12px; color: #999; font-size: 10px; letter-spacing: 2px; text-transform: uppercase;">Récapitulatif</p>
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
          <tbody>
            ${productRows}
          </tbody>
          <tfoot>
            <tr>
              <td style="padding: 16px 0; font-weight: 700; font-size: 14px; color: #1A1A1A; border-top: 2px solid #1A1A1A;">Total</td>
              <td style="padding: 16px 0; text-align: right; font-weight: 700; font-size: 16px; color: #C8A951; border-top: 2px solid #1A1A1A;">${formattedTotal}</td>
            </tr>
          </tfoot>
        </table>

        <div style="border: 1px solid #eee; padding: 20px; margin-bottom: 30px;">
          <p style="margin: 0 0 6px; color: #999; font-size: 10px; letter-spacing: 2px; text-transform: uppercase;">Livraison</p>
          <p style="margin: 0; color: #1A1A1A; line-height: 1.6; font-size: 14px;">
            ${contact.firstName} ${contact.lastName}<br>
            ${contact.address}<br>
            ${contact.city}
          </p>
        </div>

        <p style="color: #bbb; font-size: 12px; line-height: 1.6; margin: 0;">
          Pour toute question, contactez-nous par retour de mail.
        </p>
      </div>

      <div style="background: #0A0A0A; padding: 20px 30px; text-align: center;">
        <p style="margin: 0; color: #555; font-size: 10px; letter-spacing: 2px; text-transform: uppercase;">© 2026 Orinoco</p>
      </div>
    </div>
  </body>
  </html>`;

  try {
    const info = await emailTransporter.sendMail({
      from: '"Orinoco Shop" <ace001017@gmail.com>',
      to: contact.email,
      subject: 'Confirmation de commande #' + orderId.substring(0, 8),
      html: htmlContent
    });
    console.log('Email envoyé à ' + contact.email);
    return 'sent';
  } catch (error) {
    console.error('Erreur envoi email:', error.message);
    return null;
  }
}

// Middleware
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content, Accept, Content-Type, Authorization');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
  next();
});

app.use('/images', express.static(path.join(__dirname, 'images')));
app.use(bodyParser.json());

// Données produits
function imgUrl(filename) {
  return 'http://localhost:' + PORT + '/images/' + filename;
}

const cameras = [
  { _id: '5be1ed3f1c9d440000a730e7', name: 'Ancien Appareil Photo Vintage', price: 3500, description: 'Cet appareil photo rétro est parfait pour les collectionneurs. Son design élégant et sa mécanique précise en font un objet de valeur.', lenses: ['Standard', 'Grand angle', 'Téléobjectif'], imageUrl: imgUrl('vcam_1.jpg') },
  { _id: '5be1ed3f1c9d440000a730e8', name: 'Caméra Retro Compacte', price: 4200, description: 'Une caméra vintage compacte idéale pour capturer vos souvenirs avec un charme unique.', lenses: ['50mm', '35mm', '85mm'], imageUrl: imgUrl('vcam_2.jpg') },
  { _id: '5be1ed3f1c9d440000a730e9', name: 'Appareil Photo Collection', price: 5800, description: 'Pièce de collection rare en excellent état. Parfait pour les amateurs de photographie classique.', lenses: ['Macro', 'Zoom', 'Portrait'], imageUrl: imgUrl('vcam_3.jpg') },
  { _id: '5be1ed3f1c9d440000a730ea', name: 'Caméra Classique Argentique', price: 2900, description: 'Replongez dans l\'ère de la photographie argentique avec cette magnifique caméra classique.', lenses: ['28mm', '50mm', '100mm'], imageUrl: imgUrl('vcam_4.jpg') },
  { _id: '5be1ed3f1c9d440000a730eb', name: 'Appareil Photo Prestige', price: 6500, description: 'Un appareil photo de prestige, symbole d\'excellence et de savoir-faire artisanal.', lenses: ['Standard', 'Fisheye', 'Super-téléobjectif'], imageUrl: imgUrl('vcam_5.jpg') }
];

const teddies = [
  { _id: '5be9bc241c9d440000c13f00', name: 'Ourson Câlin Brun', price: 1500, description: 'Cet adorable ourson en peluche est le compagnon idéal pour les petits et les grands.', colors: ['Brun', 'Beige', 'Blanc'], imageUrl: imgUrl('teddy_1.jpg') },
  { _id: '5be9bc241c9d440000c13f01', name: 'Nounours Doux', price: 1800, description: 'Un nounours tout doux, parfait pour les câlins et les moments de tendresse.', colors: ['Rose', 'Bleu', 'Gris'], imageUrl: imgUrl('teddy_2.jpg') },
  { _id: '5be9bc241c9d440000c13f02', name: 'Ours Artisanal', price: 2500, description: 'Fabriqué à la main avec des matériaux de qualité supérieure, cet ours artisanal est unique.', colors: ['Caramel', 'Chocolat', 'Crème'], imageUrl: imgUrl('teddy_3.jpg') },
  { _id: '5be9bc241c9d440000c13f03', name: 'Peluche Velours', price: 2200, description: 'Une peluche en velours d\'une douceur incomparable, idéale comme cadeau.', colors: ['Bordeaux', 'Vert forêt', 'Marine'], imageUrl: imgUrl('teddy_4.jpg') },
  { _id: '5be9bc241c9d440000c13f04', name: 'Teddy Premium', price: 3000, description: 'Notre peluche premium, fabriquée avec le plus grand soin pour un résultat exceptionnel.', colors: ['Or', 'Argent', 'Cuivré'], imageUrl: imgUrl('teddy_5.jpg') }
];

const furniture = [
  { _id: '5bea7bd41c9d440000f96a00', name: 'Table Chêne Massif', price: 15000, description: 'Table en chêne massif, fabriquée artisanalement. Son bois noble apporte chaleur et élégance.', varnish: ['Naturel', 'Foncé', 'Miel'], imageUrl: imgUrl('oak_1.jpg') },
  { _id: '5bea7bd41c9d440000f96a01', name: 'Bureau en Bois Noble', price: 12500, description: 'Un bureau spacieux en bois noble, parfait pour un espace de travail raffiné.', varnish: ['Mat', 'Satiné', 'Brillant'], imageUrl: imgUrl('oak_2.jpg') },
  { _id: '5bea7bd41c9d440000f96a02', name: 'Étagère Artisanale', price: 8900, description: 'Étagère murale artisanale en bois massif, idéale pour ranger vos livres et objets décoratifs.', varnish: ['Chêne clair', 'Noyer', 'Ébène'], imageUrl: imgUrl('oak_3.jpg') },
  { _id: '5bea7bd41c9d440000f96a03', name: 'Commode Rustique', price: 18500, description: 'Commode rustique avec finitions soignées. Un meuble qui traverse les époques avec style.', varnish: ['Teck', 'Acajou', 'Pin'], imageUrl: imgUrl('oak_4.jpg') },
  { _id: '5bea7bd41c9d440000f96a04', name: 'Armoire Vintage', price: 22000, description: 'Une armoire vintage majestueuse, pièce maîtresse de votre intérieur.', varnish: ['Antiquité', 'Classique', 'Contemporain'], imageUrl: imgUrl('oak_5.jpg') }
];

// Routes API - Caméras
app.get('/api/cameras', (req, res) => res.status(200).json(cameras));
app.get('/api/cameras/:id', (req, res) => {
  const item = cameras.find(c => c._id === req.params.id);
  item ? res.status(200).json(item) : res.status(404).json({ error: 'Not found' });
});
app.post('/api/cameras/order', async (req, res) => {
  if (!req.body.contact || !req.body.products) return res.status(400).json({ error: 'Bad request' });
  const orderId = generateOrderId();
  const products = req.body.products.map(id => cameras.find(c => c._id === id)).filter(Boolean);
  await sendConfirmationEmail(req.body.contact, products, orderId);
  res.status(201).json({ contact: req.body.contact, products, orderId });
});

// Routes API - Peluches
app.get('/api/teddies', (req, res) => res.status(200).json(teddies));
app.get('/api/teddies/:id', (req, res) => {
  const item = teddies.find(t => t._id === req.params.id);
  item ? res.status(200).json(item) : res.status(404).json({ error: 'Not found' });
});
app.post('/api/teddies/order', async (req, res) => {
  if (!req.body.contact || !req.body.products) return res.status(400).json({ error: 'Bad request' });
  const orderId = generateOrderId();
  const products = req.body.products.map(id => teddies.find(t => t._id === id)).filter(Boolean);
  await sendConfirmationEmail(req.body.contact, products, orderId);
  res.status(201).json({ contact: req.body.contact, products, orderId });
});

// Routes API - Meubles
app.get('/api/furniture', (req, res) => res.status(200).json(furniture));
app.get('/api/furniture/:id', (req, res) => {
  const item = furniture.find(f => f._id === req.params.id);
  item ? res.status(200).json(item) : res.status(404).json({ error: 'Not found' });
});
app.post('/api/furniture/order', async (req, res) => {
  if (!req.body.contact || !req.body.products) return res.status(400).json({ error: 'Bad request' });
  const orderId = generateOrderId();
  const products = req.body.products.map(id => furniture.find(f => f._id === id)).filter(Boolean);
  await sendConfirmationEmail(req.body.contact, products, orderId);
  res.status(201).json({ contact: req.body.contact, products, orderId });
});

// Génération d'un UUID simplifié
function generateOrderId() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

// Démarrage
initEmailTransporter().then(() => {
  app.listen(PORT, () => {
    console.log('Serveur démarré sur http://localhost:' + PORT);
  });
});
