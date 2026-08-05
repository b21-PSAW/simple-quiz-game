function Quiz({
                  questionNumber,
                  totalQuestions,
                  question,
                  selectedAnswer,
                  onSelectOption,
              })
{
    return (
        <div className="quiz-card">
            <div className="quiz-card-header">
                <p className="quiz-card-progress">
                    Question {questionNumber} of {totalQuestions}
                </p>
            </div>

            <h2 className="quiz-card-question">{question.questionText}</h2>

            <div className="quiz-card-options">
                {question.options.map((option, index) => {
                    const optionLabels = ['A', 'B', 'C', 'D']
                    const optionLabel = optionLabels[index]
                    const isSelected = selectedAnswer === option

                    return (
                        <button
                            key={option}
                            type="button"
                            className={`quiz-option ${isSelected ? 'quiz-option-selected' : ''}`}
                            onClick={() => onSelectOption(option)}
                        >
                            <div className="quiz-option-content">
                                <span className="quiz-option-label">{optionLabel}.</span>
                                <span className="quiz-option-text">{' '+option}</span>
                            </div>
                            <span className="quiz-option-indicator" />
                        </button>
                    )
                })}
            </div>
        </div>
    )
}

export default Quiz