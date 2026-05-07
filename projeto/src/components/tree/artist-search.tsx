
import { useState, useEffect, useRef, useCallback } from 'react'
import { Search, User, MapPin, X, Music2, Loader2 } from 'lucide-react'
import { searchArtist, MusicBrainzArtist } from '@/lib/musicbrainz-api'

interface ArtistSearchProps {
  onSelectArtist: (artistName: string) => void
  isLoading: boolean
  disabled?: boolean
}

export function ArtistSearch({ onSelectArtist, isLoading, disabled }: ArtistSearchProps) {
  const [query, setQuery] = useState('')
  const [suggestions, setSuggestions] = useState<MusicBrainzArtist[]>([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(-1)
  const [isSearching, setIsSearching] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const inputRef = useRef<HTMLInputElement>(null)
  const suggestionsRef = useRef<HTMLDivElement>(null)
  const debounceRef = useRef<NodeJS.Timeout | null>(null)

  const searchArtists = useCallback(async (searchQuery: string) => {
    if (searchQuery.trim().length < 2) {
      setSuggestions([])
      setShowSuggestions(false)
      return
    }

    setIsSearching(true)
    setError(null)

    try {
      const results = await searchArtist(searchQuery)
      setSuggestions(results)
      setShowSuggestions(results.length > 0)
      setSelectedIndex(-1)
    } catch (err) {
      console.error('Erro ao buscar artistas:', err)
      setError('Erro ao buscar. Tente novamente.')
      setSuggestions([])
    } finally {
      setIsSearching(false)
    }
  }, [])

  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current)
    }

    if (query.trim().length >= 2) {
      debounceRef.current = setTimeout(() => {
        searchArtists(query)
      }, 300)
    } else {
      setSuggestions([])
      setShowSuggestions(false)
    }

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current)
      }
    }
  }, [query, searchArtists])

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(event.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSelectArtist = (artist: MusicBrainzArtist) => {
    setQuery(artist.name)
    setShowSuggestions(false)
    onSelectArtist(artist.name)
  }

  const handleSubmit = () => {
    if (query.trim()) {
      setShowSuggestions(false)
      onSelectArtist(query.trim())
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showSuggestions || suggestions.length === 0) {
      if (e.key === 'Enter') {
        e.preventDefault()
        handleSubmit()
      }
      return
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        setSelectedIndex(prev => prev < suggestions.length - 1 ? prev + 1 : prev)
        break
      case 'ArrowUp':
        e.preventDefault()
        setSelectedIndex(prev => prev > 0 ? prev - 1 : -1)
        break
      case 'Enter':
        e.preventDefault()
        if (selectedIndex >= 0) {
          handleSelectArtist(suggestions[selectedIndex])
        } else {
          handleSubmit()
        }
        break
      case 'Escape':
        setShowSuggestions(false)
        break
    }
  }

  const clearQuery = () => {
    setQuery('')
    setSuggestions([])
    setShowSuggestions(false)
    inputRef.current?.focus()
  }

  const getArtistTypeLabel = (type?: string) => {
    switch (type) {
      case 'Person': return 'Artista Solo'
      case 'Group': return 'Banda'
      case 'Orchestra': return 'Orquestra'
      case 'Choir': return 'Coral'
      case 'Character': return 'Personagem'
      default: return 'Artista'
    }
  }

  return (
    <div className="space-y-3">
      <div className="relative">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-[#B3B3B3]" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Pesquisar artistas ou bandas..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
            className="w-full h-10 pl-10 pr-10 rounded-full bg-[#282828] text-white text-sm placeholder:text-[#B3B3B3] focus:outline-none focus:ring-2 focus:ring-white transition-all"
            disabled={isLoading || disabled}
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
            {isSearching && (
              <Loader2 className="w-4 h-4 text-[#B3B3B3] animate-spin" />
            )}
            {query && !isSearching && (
              <button
                type="button"
                onClick={clearQuery}
                className="p-1 rounded-full hover:bg-[#3E3E3E] transition-colors"
              >
                <X className="h-3 w-3 text-[#B3B3B3]" />
              </button>
            )}
          </div>
        </div>

        {/* Suggestions Dropdown - Spotify Style */}
        {showSuggestions && suggestions.length > 0 && (
          <div
            ref={suggestionsRef}
            className="absolute z-50 w-full mt-2 bg-[#282828] rounded-lg shadow-xl overflow-hidden"
          >
            <div className="max-h-72 overflow-y-auto">
              {suggestions.map((artist, index) => {
                const isSelected = index === selectedIndex
                return (
                  <button
                    key={artist.id}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors ${
                      isSelected ? 'bg-[#3E3E3E]' : 'hover:bg-[#3E3E3E]'
                    }`}
                    onClick={() => handleSelectArtist(artist)}
                    onMouseEnter={() => setSelectedIndex(index)}
                  >
                    <div className="flex-shrink-0 w-10 h-10 rounded-full bg-[#535353] flex items-center justify-center">
                      {artist.type === 'Group' ? (
                        <Music2 className="w-5 h-5 text-[#B3B3B3]" />
                      ) : (
                        <User className="w-5 h-5 text-[#B3B3B3]" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-white truncate">{artist.name}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-[#B3B3B3]">
                          {getArtistTypeLabel(artist.type)}
                        </span>
                        {artist.country && (
                          <span className="flex items-center gap-1 text-xs text-[#B3B3B3]">
                            <MapPin className="w-3 h-3" />
                            {artist.country}
                          </span>
                        )}
                      </div>
                      {artist.disambiguation && (
                        <p className="text-xs text-[#535353] truncate mt-0.5">
                          {artist.disambiguation}
                        </p>
                      )}
                    </div>
                  </button>
                )
              })}
            </div>
            <div className="px-4 py-2 border-t border-[#3E3E3E] bg-[#242424]">
              <p className="text-xs text-[#B3B3B3]">
                {suggestions.length} resultado{suggestions.length !== 1 ? 's' : ''} da API MusicBrainz
              </p>
            </div>
          </div>
        )}

        {/* Error message */}
        {error && (
          <p className="text-xs text-[#E91429] mt-2 px-2">{error}</p>
        )}
      </div>

      {/* Search hint */}
      {!showSuggestions && query.length > 0 && query.length < 2 && (
        <p className="text-xs text-[#B3B3B3] px-2">
          Digite pelo menos 2 caracteres para pesquisar
        </p>
      )}

      <button
        onClick={handleSubmit}
        disabled={isLoading || !query.trim() || disabled}
        className="w-full py-3 rounded-full bg-[#1ED760] hover:bg-[#1DB954] hover:scale-[1.02] text-black font-bold text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
      >
        {isLoading ? (
          <span className="flex items-center justify-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            Carregando...
          </span>
        ) : (
          <span className="flex items-center justify-center gap-2">
            <Search className="w-4 h-4" />
            Carregar Árvore do Artista
          </span>
        )}
      </button>
    </div>
  )
}
