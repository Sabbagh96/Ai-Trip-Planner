import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { Input } from "@/components/ui/input";
import {
  SelectBudgetOptions,
  SelectTravelList,
} from "@/components/constants/options";
import { Button } from "@/components/ui/button";

// Fix Leaflet marker icons path
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.3/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.3/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.3/dist/images/marker-shadow.png",
});

function CreateTrip() {
  const [query, setQuery] = useState("");
  const [places, setPlaces] = useState([]);
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [formData, setFormData] = useState({}); // New state for form data

  const fetchPlaces = (event) => {
    const { value } = event.target;
    setQuery(value);

    if (value.length > 2) {
      const options = {
        method: "GET",
        headers: { accept: "application/json" },
      };

      fetch(
        `https://api.locationiq.com/v1/autocomplete?key=${
          import.meta.env.VITE_GOOGLE_PLACE_API_KEY
        }&q=${encodeURIComponent(value)}&format=json&`,
        options
      )
        .then((response) => response.json())
        .then((data) => {
          setPlaces(data);
        })
        .catch((err) => {
          console.error("Error fetching places:", err);
          setPlaces([]);
        });
    } else {
      setPlaces([]);
    }
  };

  const handleInputChange = (name, value) => {
    console.log(`${name}: ${value}`);
    setFormData((prevData) => ({ ...prevData, [name]: value })); // Update formData dynamically
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    fetchPlaces(event);
    handleInputChange(name, value);
  };

  useEffect(() => {
    console.log(formData);
  }, [formData]);

  const handlePlaceSelect = (place) => {
    console.log("Selected place:", place);
    setQuery(place.display_name);
    setSelectedPlace(place);
    handleInputChange("location", place.display_name); // Update formData with location
    setPlaces([]);
  };

  return (
    <div className="sm:px-10 md:px-32 lg:px-56 xl:px-10 px-5 mt-10 mb-10">
      <h2 className="font-bold text-3xl">
        Tell us your travel preferences 🏕️🌴
      </h2>
      <p className="mt-3 text-gray-500 text-[18px]">
        Just provide some basic information, and our trip planner will generate
        a customized itinerary based on your preferences.
      </p>

      <div className="mt-10 flex flex-col">
        <h2 className="text-xl mb-2 font-medium">
          What's your destination of choice?
        </h2>
        <input
          type="text"
          name="location"
          value={query}
          onChange={handleChange}
          placeholder="Enter a location"
          className="border border-gray-300 rounded p-2 w-full"
        />
        {places.length > 0 && (
          <ul className="mt-2 border border-gray-300 rounded">
            {places.map((place) => (
              <li
                key={`${place.place_id}-${place.display_name}`}
                className="p-2 hover:bg-gray-100 cursor-pointer"
                onClick={() => handlePlaceSelect(place)}
              >
                {place.display_name}
              </li>
            ))}
          </ul>
        )}
        {selectedPlace && (
          <div className="mt-10">
            <MapContainer
              center={[selectedPlace.lat, selectedPlace.lon]}
              zoom={13}
              style={{ height: "350px", width: "100%", borderRadius: 25 }}
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              />
              <Marker position={[selectedPlace.lat, selectedPlace.lon]}>
                <Popup>{selectedPlace.display_name}</Popup>
              </Marker>
            </MapContainer>
          </div>
        )}
        <h2 className="text-xl mb-2 font-medium mt-10">
          How many days are you planning your trip?
        </h2>
        <Input
          placeholder="Ex. 3"
          type="number"
          name="tripDays"
          onChange={(e) => handleInputChange("noOfDays", e.target.value)}
        />
        <h2 className="text-xl mb-2 font-medium mt-10">What is Your Budget?</h2>
        <div className="grid grid-cols-3 gap-5 mt-5 cursor-pointer">
          {SelectBudgetOptions.map((item, index) => (
            <div
              key={index}
              className={`p-4 border-[2px] rounded-lg bg-gray-50  hover:shadow-lg transition-all duration-100 delay-75
                ${
                  formData?.budget == item.title &&
                  "shadow-xl border-yellow-500 border-[3px] bg-gradient-to-br from-cyan-200 via-emerald-200 to-emerald-300"
                }`}
              onClick={() => handleInputChange("budget", item.title)}
            >
              <h2 className="text-4xl">{item.icon}</h2>
              <h2 className="font-bold text-lg">{item.title}</h2>
              <h2 className="text-sm text-gray-500">{item.desc}</h2>
            </div>
          ))}
        </div>
        <h2 className="text-xl mb-2 font-medium mt-10">
          Who do you plan on traveling with on your next adventure?
        </h2>
        <div className="grid grid-cols-3 gap-5 mt-5 cursor-pointer">
          {SelectTravelList.map((item, index) => (
            <div
              key={index}
              className={`p-4 border-[2px] rounded-lg bg-gray-50  hover:shadow-lg transition-all duration-100 delay-75 ${
                formData?.traveler == item.people &&
                "shadow-xl border-yellow-500 border-[3px] duration-400 bg-gradient-to-br from-cyan-200 via-emerald-200 to-emerald-300"
              }`}
              onClick={() => handleInputChange("traveler", item.people)}
            >
              <h2 className="text-4xl">{item.icon}</h2>
              <h2 className="font-bold text-lg">{item.title}</h2>
              <h2 className="text-sm text-gray-500">{item.desc}</h2>
            </div>
          ))}
        </div>

        <div className="my-10 justify-end flex">
          <Button>Generate Trip</Button>
        </div>
      </div>
    </div>
  );
}

export default CreateTrip;
