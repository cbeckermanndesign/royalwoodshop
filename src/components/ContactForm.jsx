import { Form, useActionData, useNavigation } from 'react-router'

const FieldError = ({ children }) =>
  children ? <p className="font-sans text-sm text-red-700">{children}</p> : null

/* The contact form: its own code, shown beside the page's intro. Posts to the route's action. */
export default function ContactForm() {
  const data = useActionData()
  const sending = useNavigation().state === 'submitting'
  const submitted = data?.ok
  const errors = data?.errors ?? {}
  const values = data?.values ?? {}

  return (
    <div className="flex-1">
      {submitted ? (
                  <div className="rounded-2xl border border-royal-blue/20 bg-white p-10 text-center">
                    <p className="font-serif text-2xl font-bold text-royal-blue">Thank you!</p>
                    <p className="mt-3 font-sans text-lg text-gray-600">
                      We&rsquo;ve received your message and will be in touch soon.
                    </p>
                  </div>
                ) : (
                  <Form method="post" className="flex flex-col gap-5">
                    <p className="font-sans text-sm text-gray-500">
                      Fields marked <span className="text-red-600">*</span> are required.
                    </p>
                    {/* Honeypot: hidden from people, irresistible to bots. */}
                    <div aria-hidden="true" className="absolute -left-[9999px]">
                      <label>Company<input type="text" name="company" tabIndex={-1} autoComplete="off" /></label>
                    </div>
      
                    <div className="flex flex-col gap-2">
                      <label htmlFor="name" className="font-sans text-sm font-medium text-tundora">
                        Name <span aria-hidden="true" className="text-red-600">*</span>
                      </label>
                      <input
                        id="name"
                        name="name"
                        defaultValue={values.name}
                        type="text"
                        required
                        className="rounded-lg border border-gray-300 px-4 py-3 font-sans focus:border-royal-blue focus:outline-none"
                      />
                      <FieldError>{errors.name}</FieldError>
                    </div>
      
                    <div className="flex flex-col gap-2">
                      <label htmlFor="email" className="font-sans text-sm font-medium text-tundora">
                        Email <span aria-hidden="true" className="text-red-600">*</span>
                      </label>
                      <input
                        id="email"
                        name="email"
                        defaultValue={values.email}
                        type="email"
                        required
                        className="rounded-lg border border-gray-300 px-4 py-3 font-sans focus:border-royal-blue focus:outline-none"
                      />
                      <FieldError>{errors.email}</FieldError>
                    </div>
      
                    <div className="flex flex-col gap-2">
                      <label htmlFor="phone" className="font-sans text-sm font-medium text-tundora">
                        Phone <span className="font-normal text-gray-500">(optional)</span>
                      </label>
                      <input
                        id="phone"
                        name="phone"
                        defaultValue={values.phone}
                        type="tel"
                        className="rounded-lg border border-gray-300 px-4 py-3 font-sans focus:border-royal-blue focus:outline-none"
                      />
                    </div>
      
                    <div className="flex flex-col gap-2">
                      <label htmlFor="message" className="font-sans text-sm font-medium text-tundora">
                        Message <span aria-hidden="true" className="text-red-600">*</span>
                      </label>
                      <textarea
                        id="message"
                        name="message"
                        defaultValue={values.message}
                        rows={5}
                        required
                        className="rounded-lg border border-gray-300 px-4 py-3 font-sans focus:border-royal-blue focus:outline-none"
                      />
                      <FieldError>{errors.message}</FieldError>
                    </div>
      
                    {data?.formError && (
                      <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 font-sans text-sm text-red-800">
                        {data.formError}
                      </p>
                    )}
      
                    <button
                      type="submit"
                      disabled={sending}
                      className="mt-2 w-fit rounded-lg border border-royal-blue bg-royal-blue px-6 py-4 font-sans text-base text-white transition-colors hover:border-royal-blue-dark hover:bg-royal-blue-dark disabled:opacity-60"
                    >
                      {sending ? 'Sending…' : 'Send Message'}
                    </button>
                  </Form>
                )}
    </div>
  )
}
