import { OpenSend } from '@open-send/opensend'

const opensend = new OpenSend()

const template = await opensend.templates.create({
  name: 'Order shipped',
  subject: 'Your order {{ORDER}} is on its way',
  design: {
    preview: 'Order {{ORDER}} has shipped',
    style: { backgroundColor: '#f4f4f5', maxWidth: '600px', fontFamily: 'Arial, sans-serif' },
    body: [
      {
        kind: 'Container',
        style: { backgroundColor: '#ffffff', padding: '24px' },
        children: [
          { kind: 'Heading', as: 'h2', text: 'Thanks, {{NAME}}' },
          { kind: 'Text', text: 'Your order {{ORDER}} left our warehouse today.' },
          {
            kind: 'Button',
            href: '{{TRACKING_URL}}',
            text: 'Follow your order',
            style: { backgroundColor: '#111111', color: '#ffffff', padding: '12px 20px' },
          },
        ],
      },
    ],
  },
})

console.log(template.variables, template.text)
