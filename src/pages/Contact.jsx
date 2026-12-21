import ContactForm from '../components/ContactForm'
import MapEmbed from '../components/MapEmbedClient'

/* Fallback contact page (used until the database version is live). The form is in ContactForm. */
export default function Contact() {
  return (
    <div className="w-full bg-[#fbfbfb]">
      <div className="mx-auto flex max-w-[1147px] flex-col gap-14 px-6 py-16 lg:flex-row lg:px-8 lg:py-24">
        <div className="flex flex-1 flex-col gap-8">
          <div className="flex flex-col gap-4">
            <h1 className="font-serif text-3xl font-bold text-royal-blue lg:text-[36px]">
              Contact Us
            </h1>
            <p className="font-sans text-lg leading-relaxed text-gray-600">
              Have a project in mind or need a quote? Send us a message and our team will
              get back to you shortly.
            </p>
          </div>

          <div className="flex flex-col gap-6 font-sans text-lg text-gray-600">
            <div>
              <p className="font-medium text-royal-blue">Showroom</p>
              <p>18237 Woodbine Ave, Sharon, ON L0G 1V0</p>
            </div>
            <div>
              <p className="font-medium text-royal-blue">Phone</p>
              <p><a href="tel:9057271387" className="hover:underline">905-727-1387</a></p>
            </div>
            <div>
              <p className="font-medium text-royal-blue">Email</p>
              <p>info@royalwoodshop.com</p>
            </div>
            <div>
              <p className="font-medium text-royal-blue">Hours</p>
              <p>Monday – Friday, 7:00am – 5:30pm</p>
              <p>Saturday, 9:00am – 4:00pm</p>
            </div>
          </div>
        </div>

        <ContactForm />
      </div>

      <MapEmbed />
    </div>
  )
}
