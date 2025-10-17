import { Resend } from 'resend';
import { ReservaEmail } from '../../../../emails/ReservaEmail';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: Request) {
  try {
    const { to } = await request.json();

    if (!to) {
      return Response.json({ error: 'Email destination is required' }, { status: 400 });
    }

    const { data, error } = await resend.emails.send({
      from: 'onboarding@resend.dev', // Cambia por tu dominio verificado en Resend
      to: [to],
      subject: 'Confirmación de Reserva Hotelera',
      react: ReservaEmail({ patientName: 'Estimado paciente' }),
    });

    if (error) {
      console.error('Error sending email:', error);
      return Response.json({ error: 'Failed to send email' }, { status: 500 });
    }

    return Response.json({ 
      message: 'Email sent successfully', 
      id: data?.id 
    });

  } catch (error) {
    console.error('Error in API route:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}
