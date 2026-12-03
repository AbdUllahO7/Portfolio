"use client"

import { motion } from "framer-motion"
import { useState, useMemo } from "react"
import { useTranslation } from "react-i18next"
import { getCaseStudies } from "@/constants/caseStudiesData"
import { Tilt3DCard } from "@/components/ui/tilt-3d-card"
import { 
  ExternalLink, 
  Code, 
  Users, 
  Clock, 
  TrendingUp,
  ArrowRight,
  CheckCircle,
  Apple
} from "lucide-react"
import Image from "next/image"

export default function CaseStudiesSection() {
  const { t } = useTranslation()
  const [selectedCase, setSelectedCase] = useState(0)

  const caseStudies = useMemo(() => getCaseStudies(t), [t])

  return (
    <section className="py-20 px-4 md:px-6 relative">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute -inset-[10%] opacity-5"
          animate={{
            backgroundPosition: ["0% 0%", "100% 100%"],
          }}
          transition={{
            duration: 20,
            ease: "linear",
            repeat: Number.POSITIVE_INFINITY,
            repeatType: "reverse",
          }}
          style={{
            backgroundImage:
              'url("data:image/svg+xml,%3Csvg width="100" height="100" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"%3E%3Cpath d="M11 18c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm48 25c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm-43-7c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm63 31c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM34 90c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm56-76c1.657 0 3-1.343 3-3s-3.134-3-3-3-3 1.343-3 3 1.343 3 3 3zM12 86c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm28-65c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm23-11c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-6 60c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm29 22c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zM32 63c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm57-13c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-9-21c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM60 91c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM35 41c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM12 60c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2z" fill="%23ffffff" fillOpacity="1" fillRule="evenodd"/%3E%3C/svg%3E")',
            backgroundSize: "80px 80px",
          }}
        />
      </div>

      <div className="container mx-auto max-w-7xl">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4 tracking-tight ">
            {t('caseStudies.sectionTitle')}
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto text-lg">
            {t('caseStudies.sectionDescription')}
          </p>
        </div>

        {/* Case Study Selector */}
        <div className="flex flex-wrap justify-center gap-4 mb-12">
          {caseStudies.map((study, index) => (
            <button
              key={study.id}
              onClick={() => setSelectedCase(index)}
              className={`px-6 py-3 rounded-lg text-white font-semibold transition-all duration-300 ${
                selectedCase === index
                  ? `bg-gradient-to-r ${study.color} shadow-lg`
                  : "bg-gradient-to-t from-blue-500 to-cyan-500 hover:bg-gray-700 hover:text-white"
              }`}
            >
              {study.title.split(' - ')[0]}
            </button>
          ))}
        </div>

        {/* Selected Case Study Details */}
        <motion.div
          key={selectedCase}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-12"
        >
          {/* Project Image */}
          <div className="relative">
            <Tilt3DCard maxTilt={10} className="relative overflow-hidden rounded-2xl shadow-2xl shadow-blue-950/20">
              <Image
                src={caseStudies[selectedCase].image}
                alt={caseStudies[selectedCase].title}
                width={600}
                height={400}
                className="w-full h-96 object-cover transition-transform duration-500 hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
              <div className="absolute bottom-4 left-4" style={{ transform: "translateZ(30px)" }}>
                <span className={`px-3 py-1 rounded-full text-sm font-semibold text-white bg-gradient-to-r ${caseStudies[selectedCase].color} shadow-lg`}>
                  {caseStudies[selectedCase].category}
                </span>
              </div>
            </Tilt3DCard>

            {/* Project Stats */}
            <div className="grid grid-cols-3 gap-4 mt-6">
              <div className="text-center p-4  rounded-lg border border-gray-800">
                <Clock className="h-6 w-6 mx-auto mb-2 text-blue-500" />
                <div className="text-sm ">{t('caseStudies.labels.duration')}</div>
                <div className="font-semibold ">{caseStudies[selectedCase].duration}</div>
              </div>
              <div className="text-center p-4  rounded-lg border border-gray-800">
                <Users className="h-6 w-6 mx-auto mb-2 text-green-500" />
                <div className="text-sm ">{t('caseStudies.labels.team')}</div>
                <div className="font-semibold ">{caseStudies[selectedCase].team}</div>
              </div>
              <div className="text-center p-4  rounded-lg border border-gray-800">
                <Code className="h-6 w-6 mx-auto mb-2 text-purple-500" />
                <div className="text-sm ">{t('caseStudies.labels.techStack')}</div>
                <div className="font-semibold ">{caseStudies[selectedCase].technologies.length} {t('caseStudies.labels.tools')}</div>
              </div>
            </div>
          </div>

          {/* Project Details */}
          <div className="space-y-8">
            <div>
              <h3 className="text-2xl font-bold  mb-2">
                {caseStudies[selectedCase].title}
              </h3>
              <p className="text-lg text-gray-400 mb-4">
                {caseStudies[selectedCase].subtitle}
              </p>
              <div className="flex flex-wrap gap-4 items-center mb-4">
                {caseStudies[selectedCase].isNDA ? (
                  <span
                    className={`inline-flex items-center text-white px-6 py-3 rounded-lg font-semibold bg-gradient-to-r ${caseStudies[selectedCase].color} cursor-default select-none`}
                  >
                    <span className="mr-2">🔒</span>
                    {t('caseStudies.labels.ndaProtected')}
                  </span>
                ) : (
                  <a
                    href={caseStudies[selectedCase].link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center text-white px-6 py-3 rounded-lg font-semibold bg-gradient-to-r ${caseStudies[selectedCase].color} hover:shadow-lg transition-all duration-300 group`}
                  >
                    {t('caseStudies.labels.viewLiveProject')}
                    <ExternalLink className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </a>
                )}

                {/* Google Play Button */}
                {caseStudies[selectedCase].androidLink && (
                  <a
                    href={caseStudies[selectedCase].androidLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center px-5 py-3 rounded-lg font-semibold bg-black hover:bg-gray-900 text-white border border-gray-800 hover:shadow-lg transition-all duration-300 group"
                  >
                    <svg className="w-5 h-5 mr-2 text-green-500 fill-current" viewBox="0 0 24 24">
                      <path d="M3 5.277L14.773 12 3 18.723v-13.446zM15.932 11.334l2.946-1.688L3.924 3.036l12.008 8.298zm.001 1.332L3.924 20.964l14.954-6.61-2.945-1.688zm1.09-0.666l4.238-2.427a1.077 1.077 0 010 1.83l-4.238 2.427-.001-1.83z"/>
                    </svg>
                    {t('caseStudies.labels.viewPlayStore')}
                  </a>
                )}

                {/* Apple App Store Button */}
                {caseStudies[selectedCase].iosLink && (
                  <a
                    href={caseStudies[selectedCase].iosLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center px-5 py-3 rounded-lg font-semibold bg-black hover:bg-gray-900 text-white border border-gray-800 hover:shadow-lg transition-all duration-300 group"
                  >
                    <Apple className="w-5 h-5 mr-2 text-white" />
                    {t('caseStudies.labels.viewAppStore')}
                  </a>
                )}
              </div>
            </div>

            {/* Challenge & Solution */}
            <div className="space-y-6">
              <div>
                <h4 className="text-lg font-semibold  mb-3 flex items-center">
                  <div className="w-2 h-2 bg-red-500 rounded-full mr-3"></div>
                  {t('caseStudies.labels.challenge')}
                </h4>
                <p className="text-gray-400 leading-relaxed">
                  {caseStudies[selectedCase].problem}
                </p>
              </div>

              <div>
                <h4 className="text-lg font-semibold  mb-3 flex items-center">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
                  {t('caseStudies.labels.solution')}
                </h4>
                <p className="text-gray-400 leading-relaxed">
                  {caseStudies[selectedCase].solution}
                </p>
              </div>
            </div>

            {/* Technologies Used */}
            <div>
              <h4 className="text-lg font-semibold  mb-4">{t('caseStudies.labels.technologiesUsed')}</h4>
              <div className="flex flex-wrap gap-2">
                {caseStudies[selectedCase].technologies.map((tech, index) => (
                  <span
                    key={index}
                    className="px-3 py-1  rounded-full text-sm border border-gray-700"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {/* Key Features */}
            <div>
              <h4 className="text-lg font-semibold  mb-4">{t('caseStudies.labels.keyFeatures')}</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {caseStudies[selectedCase].features.map((feature, index) => (
                  <div key={index} className="flex items-center ">
                    <CheckCircle className="h-4 w-4 text-green-500 mr-3 flex-shrink-0" />
                    <span className="text-sm">{feature}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Results */}
            <div>
              <h4 className="text-lg font-semibold  mb-4 flex items-center">
                <TrendingUp className="h-5 w-5 mr-2 text-green-500" />
                {t('caseStudies.labels.resultsAchieved')}
              </h4>
              <div className="space-y-2">
                {caseStudies[selectedCase].results.map((result, index) => (
                  <div key={index} className="flex items-center ">
                    <ArrowRight className="h-4 w-4 text-green-500 mr-3 flex-shrink-0" />
                    <span>{result}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* CTA Section */}
        <motion.div 
          className="text-center mt-16  rounded-2xl p-8 border border-gray-700"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5 }}
        >
          <h3 className="text-2xl font-bold  mb-4">{t('caseStudies.cta.title')}</h3>
          <p className="mb-6 max-w-2xl mx-auto">
            {t('caseStudies.cta.description')}
          </p>
          <button className="bg-gradient-to-r from-blue-500 to-purple-600 px-8 py-3 rounded-lg font-semibold hover:from-blue-600 hover:to-purple-700 transition-all duration-300 transform hover:scale-105">
            {t('caseStudies.cta.button')}
          </button>
        </motion.div>
      </div>
    </section>
  )
}