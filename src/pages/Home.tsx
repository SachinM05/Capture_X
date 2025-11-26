import React from 'react';
import { Link } from 'react-router-dom';
import { Camera, Grip as Tripod, Zap, Mic, Smartphone, ArrowRight } from 'lucide-react';

const Home: React.FC = () => {
  const categories = [
    {
      name: 'Cameras',
      icon: Camera,
      description: 'Professional DSLR and mirrorless cameras',
      link: '/products?category=cameras',
      image: 'https://www.exibartstreet.com/wp-content/uploads/2022/11/canon-unveils-the-eos-r6-mark-ii-exibart-street-photography-00-1038x779.jpeg'
    },
    {
      name: 'Tripods',
      icon: Tripod,
      description: 'Stable support for perfect shots',
      link: '/products?category=tripods',
      image: 'https://m.media-amazon.com/images/I/61irwsUPQmL._UF1000,1000_QL80_.jpg'
    },
    {
      name: 'Studio Lights',
      icon: Zap,
      description: 'Professional lighting equipment',
      link: '/products?category=lights',
      image: 'https://i.ytimg.com/vi/B5p2RNc2Q_c/maxresdefault.jpg'
    },
    {
      name: 'Microphones',
      icon: Mic,
      description: 'Crystal clear audio recording',
      link: '/products?category=microphones',
      image: 'https://m.media-amazon.com/images/I/61h78MEXojL.jpg'
    },
    {
      name: 'Gimbals',
      icon: Smartphone,
      description: 'Smooth video stabilization',
      link: '/products?category=gimbals',
      image: 'https://www.aeromotus.com/wp-content/uploads/2018/01/dji-ronin-s.jpg'
    },
    {
      name: 'Drones',
      icon: Camera,
      description: 'Aerial photography and videography',
      link: '/products?category=drones',
      image: 'https://cdn.shopify.com/s/files/1/1398/4647/files/DJI-Mavic-3-featured4-1300x750_1.jpg?v=1637060796'
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-900 via-blue-800 to-purple-800 text-white">
        <div className="absolute inset-0 bg-black bg-opacity-20"></div>
        <div className="relative max-w-7xl mx-auto px-4 py-24 sm:py-32">
          <div className="text-center">
            <h1 className="text-5xl sm:text-7xl font-bold mb-6">
              Capture Your
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500">
                Perfect Moment
              </span>
            </h1>
            <p className="text-xl sm:text-2xl text-gray-200 mb-8 max-w-3xl mx-auto">
              Discover professional-grade media accessories for creators, photographers, 
              and videographers. From cameras to studio lights, we have everything you need.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/products"
                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-lg text-lg font-semibold transition-colors inline-flex items-center justify-center space-x-2"
              >
                <span>Shop Now</span>
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                to="/products?category=cameras"
                className="border-2 border-white text-white hover:bg-white hover:text-blue-900 px-8 py-4 rounded-lg text-lg font-semibold transition-colors"
              >
                View Cameras
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Featured Categories
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Explore our curated collection of professional media accessories 
              designed for creators who demand excellence.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {categories.map((category, index) => {
              const IconComponent = category.icon;
              return (
                <Link
                  key={index}
                  to={category.link}
                  className="group bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
                >
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={category.image}
                      alt={category.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                    <div className="absolute top-4 left-4 bg-white/20 backdrop-blur-sm rounded-full p-3">
                      <IconComponent className="w-6 h-6 text-white" />
                    </div>
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                      {category.name}
                    </h3>
                    <p className="text-gray-600 mb-4">
                      {category.description}
                    </p>
                    <div className="flex items-center text-blue-600 font-semibold group-hover:text-blue-700">
                      <span>Shop Now</span>
                      <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Why Choose CaptureX?
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Camera className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Professional Quality</h3>
              <p className="text-gray-600">
                Every product is carefully selected to meet professional standards 
                and exceed your expectations.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Zap className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Fast Shipping</h3>
              <p className="text-gray-600">
                Quick and secure delivery to get your equipment ready 
                for your next creative project.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Mic className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Expert Support</h3>
              <p className="text-gray-600">
                Our team of photography and videography experts is here 
                to help you choose the right gear.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-blue-600 py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Ready to Elevate Your Content?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Join thousands of creators who trust CaptureX for their professional media needs.
          </p>
          <Link
            to="/products"
            className="bg-white text-blue-600 px-8 py-4 rounded-lg text-lg font-semibold hover:bg-gray-100 transition-colors inline-flex items-center space-x-2"
          >
            <span>Start Shopping</span>
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;